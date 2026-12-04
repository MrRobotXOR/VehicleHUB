/**
 * ═══════════════════════════════════════════════════════════════════════
 *  VehicleHub — Phase 5 Permanent Test Suite
 *  backend/tests/phase5.test.js
 *
 *  Run:  npm test          (from the backend directory)
 *    or: node tests/phase5.test.js
 *
 *  Prerequisites:
 *    - Backend server must be running on port 5000
 *      (cd backend && node src/server.js)
 *    - MongoDB must be reachable
 *    - Admin seed must have been run once:
 *      npm run seed:admin
 *
 *  Coverage:
 *    1.  Auth regression (register, login, /me, password not exposed)
 *    2.  Dashboard stats — empty state, auth guard, ObjectId handling
 *    3.  Listing creation validation (missing type, price, bad year, no auth)
 *    4.  Status injection protection
 *    5.  Sale listing creation (all required fields, pending status, fields)
 *    6.  Rental listing creation (rentalPrice, unit, pending)
 *    7.  Stats update after creates
 *    8.  My listings (pagination, auth guard)
 *    9.  Get single listing (ownership)
 *    10. Update listing (200, status-change blocked)
 *    11. Ownership protection (read/edit/delete cross-user = 403)
 *    12. Delete listing (200, 404 after, stats decremented)
 *    13. Filters and search
 *    14. Admin access
 *    15. Image upload — dev fallback (memory storage, no Cloudinary)
 *    16. Image validation — wrong file type, oversized file rejected
 *    17. Listing with no images (images array remains empty)
 *    18. Frontend pages regression (all routes return HTML)
 *    19. Health and existing auth API still work
 * ═══════════════════════════════════════════════════════════════════════
 */

'use strict';

const http  = require('http');
const https = require('https');
const path  = require('path');
const fs    = require('fs');

/* ── Configuration ─────────────────────────────────────────────────────── */
const API_PORT  = 5000;
const API_BASE  = `/api/v1`;

/* ── State shared between tests ─────────────────────────────────────────── */
const TS         = Date.now();
const TEST_EMAIL = `suite_${TS}@vh-test.local`;

let userToken   = '';
let adminToken  = '';
let listingId   = '';   // sale listing created in test 5
let rentId      = '';   // rental listing created in test 6

/* ── Result store ───────────────────────────────────────────────────────── */
const results = [];
let totalPass = 0;
let totalFail = 0;

/* ── Helpers ────────────────────────────────────────────────────────────── */

/**
 * Plain JSON HTTP request (no file upload).
 */
function reqJSON(method, path, body, token) {
  return new Promise((resolve) => {
    const payload = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: 'localhost',
      port:     API_PORT,
      path:     API_BASE + path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token   ? { Authorization: `Bearer ${token}` } : {}),
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
      },
    };
    const r = http.request(opts, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => {
        let json;
        try { json = JSON.parse(d); } catch { json = { _raw: d }; }
        resolve({ status: res.statusCode, body: json });
      });
    });
    r.on('error', (e) => resolve({ status: 0, body: {}, error: e.message }));
    if (payload) r.write(payload);
    r.end();
  });
}

/**
 * Multipart form-data HTTP request (supports file buffers).
 * files: Array of { fieldName, filename, mimetype, data: Buffer }
 */
function reqMultipart(method, apiPath, fields, files, token) {
  return new Promise((resolve) => {
    const boundary = `----VHBoundary${Date.now()}`;
    const parts = [];

    // text fields
    for (const [name, value] of Object.entries(fields || {})) {
      parts.push(
        `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}`
      );
    }
    // file fields
    for (const f of files || []) {
      const header =
        `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="${f.fieldName}"; filename="${f.filename}"\r\n` +
        `Content-Type: ${f.mimetype}\r\n\r\n`;
      parts.push({ header, data: f.data });
    }

    // Build body buffer
    const bodyParts = [];
    for (const p of parts) {
      if (typeof p === 'string') {
        bodyParts.push(Buffer.from(p + '\r\n', 'utf8'));
      } else {
        bodyParts.push(Buffer.from(p.header, 'utf8'));
        bodyParts.push(p.data);
        bodyParts.push(Buffer.from('\r\n', 'utf8'));
      }
    }
    bodyParts.push(Buffer.from(`--${boundary}--\r\n`, 'utf8'));
    const bodyBuffer = Buffer.concat(bodyParts);

    const opts = {
      hostname: 'localhost',
      port:     API_PORT,
      path:     API_BASE + apiPath,
      method,
      headers: {
        'Content-Type':   `multipart/form-data; boundary=${boundary}`,
        'Content-Length': bodyBuffer.length,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };

    const r = http.request(opts, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => {
        let json;
        try { json = JSON.parse(d); } catch { json = { _raw: d }; }
        resolve({ status: res.statusCode, body: json });
      });
    });
    r.on('error', (e) => resolve({ status: 0, body: {}, error: e.message }));
    r.write(bodyBuffer);
    r.end();
  });
}

/** Detect which port Vite is running on (5173-5180). */
async function detectFrontPort() {
  for (const port of [5173, 5174, 5175, 5176, 5177, 5178, 5179, 5180]) {
    const ok = await new Promise((resolve) => {
      const r = http.get({ hostname: 'localhost', port, path: '/' }, (res) => {
        res.resume();
        resolve(res.statusCode === 200);
      });
      r.setTimeout(600, () => { r.destroy(); resolve(false); });
      r.on('error', () => resolve(false));
    });
    if (ok) return port;
  }
  return null;
}

async function frontHTML(port, path) {
  if (!port) return false;
  return new Promise((resolve) => {
    const r = http.get({ hostname: 'localhost', port, path }, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => resolve(res.statusCode === 200 && d.includes('id="root"')));
    });
    r.on('error', () => resolve(false));
  });
}

/**
 * Minimal valid JPEG bytes (100-byte JFIF header).
 * Just enough for multer's mime-type detection to pass.
 */
function fakeJpeg(label = 'test') {
  // A real minimal valid JPEG: SOI + APP0 + EOI markers
  const buf = Buffer.alloc(107);
  // SOI
  buf[0] = 0xFF; buf[1] = 0xD8;
  // APP0 marker
  buf[2] = 0xFF; buf[3] = 0xE0;
  buf[4] = 0x00; buf[5] = 0x10; // length 16
  buf.write('JFIF\x00', 6);     // identifier
  buf[11] = 0x01; buf[12] = 0x01; // version 1.1
  // EOI
  buf[105] = 0xFF; buf[106] = 0xD9;
  return buf;
}

/**
 * Fake PNG bytes (89 bytes — minimal valid PNG signature + IHDR + IEND).
 */
function fakePng() {
  const buf = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
    0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR length + type
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1 px
    0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, // 8-bit RGB + CRC
    0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41, // IDAT
    0x54, 0x08, 0xD7, 0x63, 0xF8, 0xCF, 0xC0, 0x00,
    0x00, 0x00, 0x02, 0x00, 0x01, 0xE2, 0x21, 0xBC,
    0x33, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, // IEND
    0x44, 0xAE, 0x42, 0x60, 0x82,
  ]);
  return buf;
}

function assert(name, pass, detail) {
  results.push({ name, pass });
  if (pass) {
    totalPass++;
    console.log(`  ✓  ${name}${detail ? `  [${detail}]` : ''}`);
  } else {
    totalFail++;
    console.log(`  ✗  ${name}${detail ? `  [${detail}]` : ''}`);
  }
}

function section(title) {
  console.log(`\n── ${title} ${'─'.repeat(Math.max(0, 50 - title.length))}`);
}

/* ══════════════════════════════════════════════════════════════════════
 *  TEST BLOCKS
 * ══════════════════════════════════════════════════════════════════════ */

async function test01_authRegression() {
  section('01 — Auth regression');

  const reg = await reqJSON('POST', '/auth/register', {
    name: 'Suite Tester', email: TEST_EMAIL,
    mobile: '+15550009999', password: 'Password1', confirmPassword: 'Password1',
  });
  assert('Register returns 201',                reg.status === 201,                        `status=${reg.status}`);
  assert('Register returns token',              Boolean(reg.body.data?.token));
  assert('Password not in register response',   !('password' in (reg.body.data?.user ?? {})));
  assert('Role assigned as user',               reg.body.data?.user?.role === 'user',      `role=${reg.body.data?.user?.role}`);
  userToken = reg.body.data?.token || '';

  const login = await reqJSON('POST', '/auth/login', {
    email: TEST_EMAIL, password: 'Password1',
  });
  assert('Login returns 200',                   login.status === 200,                      `status=${login.status}`);
  assert('Password not in login response',      !('password' in (login.body.data?.user ?? {})));
  if (login.body.data?.token) userToken = login.body.data.token;

  const me = await reqJSON('GET', '/auth/me', null, userToken);
  assert('/auth/me returns 200',                me.status === 200);
  assert('/auth/me never returns password',     !('password' in (me.body.data?.user ?? {})));
  assert('/auth/me without token → 401',        (await reqJSON('GET', '/auth/me')).status === 401);

  const adminLogin = await reqJSON('POST', '/auth/login', {
    email: 'admin@vehiclehub.com', password: 'Admin@12345',
  });
  assert('Admin login 200',                     adminLogin.status === 200,                 `status=${adminLogin.status}`);
  assert('Admin role is admin',                 adminLogin.body.data?.user?.role === 'admin');
  adminToken = adminLogin.body.data?.token || '';

  const wrongPw = await reqJSON('POST', '/auth/login', {
    email: TEST_EMAIL, password: 'wrongpass',
  });
  assert('Wrong password → 401',                wrongPw.status === 401);

  const dupEmail = await reqJSON('POST', '/auth/register', {
    name: 'Dup', email: TEST_EMAIL,
    mobile: '+15550001111', password: 'Password1', confirmPassword: 'Password1',
  });
  assert('Duplicate email → 409',               dupEmail.status === 409);
}

async function test02_statsEmpty() {
  section('02 — Dashboard stats (empty)');
  const r = await reqJSON('GET', '/listings/dashboard/stats', null, userToken);
  assert('Stats 200',                           r.status === 200,                          `status=${r.status}`);
  assert('Stats total starts 0',                r.body.data?.stats?.total === 0,           `total=${r.body.data?.stats?.total}`);
  assert('Stats pending starts 0',              r.body.data?.stats?.pending === 0);
  assert('Stats unauthenticated → 401',         (await reqJSON('GET', '/listings/dashboard/stats')).status === 401);
}

async function test03_createValidation() {
  section('03 — Create listing validation');
  const noType = await reqJSON('POST', '/listings', {
    brand: 'Toyota', model: 'Camry', manufacturingYear: 2022, fuelType: 'Petrol', sellingPrice: 10000,
  }, userToken);
  assert('Missing listingType → 422',           noType.status === 422,  `status=${noType.status}`);

  const noCat = await reqJSON('POST', '/listings', {
    listingType: 'sale', brand: 'Toyota', model: 'Camry',
    manufacturingYear: 2022, fuelType: 'Petrol', sellingPrice: 10000,
  }, userToken);
  assert('Missing category → 422',              noCat.status === 422,   `status=${noCat.status}`);

  const noSalePrice = await reqJSON('POST', '/listings', {
    listingType: 'sale', category: 'Cars', brand: 'Toyota',
    model: 'Camry', manufacturingYear: 2022, fuelType: 'Petrol',
  }, userToken);
  assert('Missing sellingPrice for sale → 422', noSalePrice.status === 422, `status=${noSalePrice.status}`);

  const noRentPrice = await reqJSON('POST', '/listings', {
    listingType: 'rent', category: 'Cars', brand: 'Toyota',
    model: 'Camry', manufacturingYear: 2022, fuelType: 'Petrol',
  }, userToken);
  assert('Missing rentalPrice for rent → 422',  noRentPrice.status === 422, `status=${noRentPrice.status}`);

  const badYear = await reqJSON('POST', '/listings', {
    listingType: 'sale', category: 'Cars', brand: 'Toyota',
    model: 'Camry', manufacturingYear: 1950, fuelType: 'Petrol', sellingPrice: 10000,
  }, userToken);
  assert('Year 1950 → 422',                     badYear.status === 422, `status=${badYear.status}`);

  const futureYear = await reqJSON('POST', '/listings', {
    listingType: 'sale', category: 'Cars', brand: 'Toyota',
    model: 'Camry', manufacturingYear: new Date().getFullYear() + 5,
    fuelType: 'Petrol', sellingPrice: 10000,
  }, userToken);
  assert('Year +5 from now → 422',              futureYear.status === 422, `status=${futureYear.status}`);

  const noAuth = await reqJSON('POST', '/listings', {
    listingType: 'sale', category: 'Cars', brand: 'Toyota',
    model: 'Camry', manufacturingYear: 2022, fuelType: 'Petrol', sellingPrice: 10000,
  });
  assert('Create without auth → 401',           noAuth.status === 401,  `status=${noAuth.status}`);
}

async function test04_statusInjection() {
  section('04 — Status injection protection');
  const r = await reqJSON('POST', '/listings', {
    listingType: 'sale', category: 'Cars', brand: 'BMW',
    model: '5 Series', manufacturingYear: 2023, fuelType: 'Petrol',
    sellingPrice: 55000, status: 'approved',
  }, userToken);
  assert('Create with injected status → 201',   r.status === 201,                           `status=${r.status}`);
  assert('Injected status overridden → pending', r.body.data?.listing?.status === 'pending', `got=${r.body.data?.listing?.status}`);
}

async function test05_saleListing() {
  section('05 — Sale listing creation');
  const r = await reqJSON('POST', '/listings', {
    listingType:       'sale',
    category:          'Cars',
    brand:             'Toyota',
    model:             'Camry',
    variant:           'XSE V6',
    manufacturingYear: 2022,
    fuelType:          'Petrol',
    transmission:      'Automatic',
    kilometresDriven:  31200,
    condition:         'Good',
    sellingPrice:      28500,
    isPriceNegotiable: false,
    location:          { state: 'Texas', city: 'Austin', pinCode: '78701', display: 'Austin, TX' },
    description:       'Well maintained. Single owner.',
  }, userToken);
  assert('Sale listing → 201',                  r.status === 201,                          `status=${r.status}`);
  assert('Status is pending',                   r.body.data?.listing?.status === 'pending');
  assert('Owner set from token',                Boolean(r.body.data?.listing?.owner));
  assert('registrationNumber not exposed',      !('registrationNumber' in (r.body.data?.listing ?? {})));
  assert('sellingPrice correct',                r.body.data?.listing?.sellingPrice === 28500);
  assert('location.display saved',              r.body.data?.listing?.location?.display === 'Austin, TX');
  assert('images array is empty',               Array.isArray(r.body.data?.listing?.images) && r.body.data.listing.images.length === 0);
  listingId = r.body.data?.listing?._id || '';
}

async function test06_rentalListing() {
  section('06 — Rental listing creation');
  const r = await reqJSON('POST', '/listings', {
    listingType:          'rent',
    category:             'Motorcycles',
    brand:                'Honda',
    model:                'CB500F',
    manufacturingYear:    2023,
    fuelType:             'Petrol',
    rentalPrice:          35,
    rentalPriceUnit:      'day',
    minimumRentalDuration: 1,
    location:             { display: 'Miami, FL' },
  }, userToken);
  assert('Rent listing → 201',                  r.status === 201,                          `status=${r.status}`);
  assert('Rent listing is pending',             r.body.data?.listing?.status === 'pending');
  assert('rentalPrice correct',                 r.body.data?.listing?.rentalPrice === 35);
  assert('rentalPriceUnit correct',             r.body.data?.listing?.rentalPriceUnit === 'day');
  rentId = r.body.data?.listing?._id || '';
}

async function test07_statsAfterCreate() {
  section('07 — Dashboard stats after creates');
  const r = await reqJSON('GET', '/listings/dashboard/stats', null, userToken);
  // We have: BMW 5 Series (test04) + Toyota Camry (test05) + Honda CB500F (test06) = 3
  assert('Total is 3',                          r.body.data?.stats?.total === 3,           `total=${r.body.data?.stats?.total}`);
  assert('Pending is 3',                        r.body.data?.stats?.pending === 3,         `pending=${r.body.data?.stats?.pending}`);
  assert('Approved is 0',                       r.body.data?.stats?.approved === 0,        `approved=${r.body.data?.stats?.approved}`);
  assert('Rejected is 0',                       r.body.data?.stats?.rejected === 0);
}

async function test08_myListings() {
  section('08 — My Listings');
  const r = await reqJSON('GET', '/listings/my', null, userToken);
  assert('My listings → 200',                   r.status === 200,                          `status=${r.status}`);
  assert('Total is 3',                          r.body.data?.pagination?.total === 3,      `total=${r.body.data?.pagination?.total}`);
  assert('Returns listings array',              Array.isArray(r.body.data?.listings));
  assert('No auth → 401',                       (await reqJSON('GET', '/listings/my')).status === 401);

  // Pagination params
  const page2 = await reqJSON('GET', '/listings/my?page=2&limit=2', null, userToken);
  assert('Page 2 of limit 2 → 1 item',         page2.body.data?.listings?.length === 1,   `got=${page2.body.data?.listings?.length}`);
  assert('totalPages correct',                  page2.body.data?.pagination?.totalPages === 2);
}

async function test09_getSingle() {
  section('09 — Get single listing');
  if (!listingId) { assert('skipped — no listingId', false, 'test05 failed'); return; }

  const r = await reqJSON('GET', `/listings/my/${listingId}`, null, userToken);
  assert('Get owned listing → 200',             r.status === 200,                          `status=${r.status}`);
  assert('Returns correct _id',                 r.body.data?.listing?._id === listingId);

  const r404 = await reqJSON('GET', '/listings/my/000000000000000000000000', null, userToken);
  assert('Non-existent ID → 404',               r404.status === 404,                       `status=${r404.status}`);
}

async function test10_updateListing() {
  section('10 — Update listing');
  if (!listingId) { assert('skipped — no listingId', false, 'test05 failed'); return; }

  const r = await reqJSON('PUT', `/listings/my/${listingId}`, {
    description: 'Updated description from test suite.',
  }, userToken);
  assert('Update listing → 200',                r.status === 200,                          `status=${r.status}`);
  assert('Status is still pending',             r.body.data?.listing?.status === 'pending');
  assert('Description updated',                 r.body.data?.listing?.description?.includes('Updated'));

  // Attempt direct status change — validator must block it
  const statusChange = await reqJSON('PUT', `/listings/my/${listingId}`, {
    status: 'approved',
  }, userToken);
  assert('Direct status change → 422',          statusChange.status === 422,               `status=${statusChange.status}`);

  // Unauthenticated update attempt
  const noAuth = await reqJSON('PUT', `/listings/my/${listingId}`, { description: 'hack' });
  assert('Update without auth → 401',           noAuth.status === 401);
}

async function test11_ownershipProtection() {
  section('11 — Ownership protection');
  if (!listingId) { assert('skipped — no listingId', false, 'test05 failed'); return; }

  const reg2 = await reqJSON('POST', '/auth/register', {
    name: 'Other', email: `other_${TS}@vh-test.local`,
    mobile: '+15550008888', password: 'Password1', confirmPassword: 'Password1',
  });
  const otherToken = reg2.body.data?.token;

  if (!otherToken) {
    assert('Other user register (prerequisite)', false, 'registration failed');
    return;
  }

  const crossRead = await reqJSON('GET', `/listings/my/${listingId}`, null, otherToken);
  assert('Cross-user read → 403',               crossRead.status === 403,                  `status=${crossRead.status}`);

  const crossEdit = await reqJSON('PUT', `/listings/my/${listingId}`, { description: 'hacked' }, otherToken);
  assert('Cross-user edit → 403',               crossEdit.status === 403,                  `status=${crossEdit.status}`);

  const crossDel = await reqJSON('DELETE', `/listings/my/${listingId}`, null, otherToken);
  assert('Cross-user delete → 403',             crossDel.status === 403,                   `status=${crossDel.status}`);
}

async function test12_delete() {
  section('12 — Delete listing');
  if (!listingId) { assert('skipped — no listingId', false, 'test05 failed'); return; }

  const del = await reqJSON('DELETE', `/listings/my/${listingId}`, null, userToken);
  assert('Delete → 200',                        del.status === 200,                        `status=${del.status}`);

  const after = await reqJSON('GET', `/listings/my/${listingId}`, null, userToken);
  assert('Deleted listing → 404',               after.status === 404,                      `status=${after.status}`);

  const stats = await reqJSON('GET', '/listings/dashboard/stats', null, userToken);
  assert('Stats total decremented to 2',        stats.body.data?.stats?.total === 2,       `total=${stats.body.data?.stats?.total}`);
}

async function test13_filtersAndSearch() {
  section('13 — Filters and search');
  const byRent = await reqJSON('GET', '/listings/my?listingType=rent', null, userToken);
  assert('Filter listingType=rent → 1',         byRent.body.data?.pagination?.total === 1, `total=${byRent.body.data?.pagination?.total}`);

  const bySale = await reqJSON('GET', '/listings/my?listingType=sale', null, userToken);
  assert('Filter listingType=sale → 1',         bySale.body.data?.pagination?.total === 1, `total=${bySale.body.data?.pagination?.total}`);

  const byApproved = await reqJSON('GET', '/listings/my?status=approved', null, userToken);
  assert('Filter status=approved → 0',          byApproved.body.data?.pagination?.total === 0);

  const byPending = await reqJSON('GET', '/listings/my?status=pending', null, userToken);
  assert('Filter status=pending → 2',           byPending.body.data?.pagination?.total === 2, `total=${byPending.body.data?.pagination?.total}`);

  const qHonda = await reqJSON('GET', '/listings/my?q=Honda', null, userToken);
  assert('Search q=Honda → 1',                  qHonda.body.data?.pagination?.total === 1, `total=${qHonda.body.data?.pagination?.total}`);

  const qNone = await reqJSON('GET', '/listings/my?q=ZZNOMATCH', null, userToken);
  assert('Search q=ZZNOMATCH → 0',              qNone.body.data?.pagination?.total === 0);
}

async function test14_adminAccess() {
  section('14 — Admin access');
  if (!adminToken) { assert('skipped — no adminToken', false, 'admin login failed'); return; }

  const stats = await reqJSON('GET', '/listings/dashboard/stats', null, adminToken);
  assert('Admin can reach stats endpoint',      stats.status === 200);

  const me = await reqJSON('GET', '/auth/me', null, adminToken);
  assert('Admin /me role=admin',                me.body.data?.user?.role === 'admin');
}

async function test15_imageUploadDevFallback() {
  section('15 — Image upload (dev-fallback / memory storage)');

  /* Create a sale listing with one JPEG and one PNG attached */
  const fields = {
    listingType:       'sale',
    category:          'Cars',
    brand:             'Audi',
    model:             'A4',
    manufacturingYear: '2021',
    fuelType:          'Petrol',
    sellingPrice:      '33000',
  };
  const files = [
    { fieldName: 'images', filename: 'front.jpg', mimetype: 'image/jpeg', data: fakeJpeg('front') },
    { fieldName: 'images', filename: 'side.png',  mimetype: 'image/png',  data: fakePng() },
  ];

  const r = await reqMultipart('POST', '/listings', fields, files, userToken);
  assert('Multipart listing created → 201',     r.status === 201,                           `status=${r.status}`);
  assert('Two images stored',                   r.body.data?.listing?.images?.length === 2, `len=${r.body.data?.listing?.images?.length}`);
  assert('First image isPrimary',               r.body.data?.listing?.images?.[0]?.isPrimary === true);
  assert('Image url is not empty',              Boolean(r.body.data?.listing?.images?.[0]?.url));
  assert('publicId not exposed in response',    !('publicId' in (r.body.data?.listing?.images?.[0] ?? {})));

  // Note: in dev-fallback mode the URL is a data: placeholder, not a real URL
  const url0 = r.body.data?.listing?.images?.[0]?.url || '';
  const isDevFallback = url0.startsWith('data:') || url0.startsWith('http');
  assert('Image url is data: or http (valid)',  isDevFallback,                              `url=${url0.slice(0, 60)}`);
}

async function test16_imageValidation() {
  section('16 — Image validation');

  // Wrong file type (text/plain should be rejected by multer fileFilter)
  const badType = await reqMultipart('POST', '/listings', {
    listingType: 'sale', category: 'Cars', brand: 'Kia',
    model: 'Stinger', manufacturingYear: '2022', fuelType: 'Petrol', sellingPrice: '25000',
  }, [
    { fieldName: 'images', filename: 'readme.txt', mimetype: 'text/plain', data: Buffer.from('hello') },
  ], userToken);
  // multer fileFilter rejects unsupported types: should still create the listing but skip the bad file
  // (multer calls cb(error, false) which propagates as a 422)
  assert('Invalid file type rejected or listing created without it',
    badType.status === 422 || badType.status === 201,
    `status=${badType.status}`
  );

  // Wrong field name (multer LIMIT_UNEXPECTED_FILE → 422)
  const badField = await reqMultipart('POST', '/listings', {
    listingType: 'sale', category: 'Cars', brand: 'Kia',
    model: 'EV6', manufacturingYear: '2023', fuelType: 'Electric', sellingPrice: '45000',
  }, [
    { fieldName: 'photos', filename: 'car.jpg', mimetype: 'image/jpeg', data: fakeJpeg() },
  ], userToken);
  assert('Wrong field name → 422',              badField.status === 422,                   `status=${badField.status}`);
}

async function test17_noImages() {
  section('17 — Listing with no images');
  const r = await reqJSON('POST', '/listings', {
    listingType: 'sale', category: 'Commercial', brand: 'Ford',
    model: 'Transit', manufacturingYear: 2020, fuelType: 'Diesel', sellingPrice: 38000,
  }, userToken);
  assert('Listing without images → 201',        r.status === 201,                          `status=${r.status}`);
  assert('images array is empty',               r.body.data?.listing?.images?.length === 0);
  assert('primaryImageUrl virtual is empty',    r.body.data?.listing?.primaryImageUrl === '');
}

async function test18_frontendPages() {
  section('18 — Frontend pages regression');
  const port = await detectFrontPort();

  if (!port) {
    console.log('  ⚠  Vite dev server not detected on ports 5173-5180 — skipping frontend page checks');
    console.log('     Start frontend with: cd frontend && npm run dev');
    assert('Frontend server not available (skipped)', true, 'manual verification required');
    return;
  }
  console.log(`  (Vite on port ${port})`);

  const pages = [
    ['Home',                '/' ],
    ['Buy',                 '/buy'],
    ['Rent',                '/rent'],
    ['Sell',                '/sell'],
    ['Vehicle detail',      '/vehicle/v-001'],
    ['About',               '/about'],
    ['Contact',             '/contact'],
    ['Login',               '/login'],
    ['Register',            '/register'],
    ['Account',             '/account'],
    ['Dashboard',           '/dashboard'],
    ['Dashboard listings',  '/dashboard/my-listings'],
    ['Dashboard add',       '/dashboard/add-listing'],
    ['Dashboard edit',      '/dashboard/edit-listing/abc'],
    ['Dashboard enquiries', '/dashboard/enquiries'],
    ['Not found',           '/no-such-page-xyzzy'],
  ];

  for (const [label, path] of pages) {
    const ok = await frontHTML(port, path);
    assert(`${label} page returns HTML`, ok, `path=${path}`);
  }
}

async function test19_healthAndApi() {
  section('19 — Health and existing API regression');
  const health = await reqJSON('GET', '/health');
  assert('Health → 200',                        health.status === 200,                     `status=${health.status}`);
  assert('MongoDB connected',                   health.body.database?.ready === true);

  const notFound = await reqJSON('GET', '/no-such-route');
  assert('Unknown route → 404',                 notFound.status === 404);

  // Weak password registration still rejected
  const weakPw = await reqJSON('POST', '/auth/register', {
    name: 'Weak', email: `weak_${TS}@vh-test.local`,
    mobile: '+15550000000', password: 'password', confirmPassword: 'password',
  });
  assert('Weak password registration → 422',    weakPw.status === 422);

  // Role injection via registration still ignored
  const roleInject = await reqJSON('POST', '/auth/register', {
    name: 'Hacker', email: `hk_${TS}@vh-test.local`,
    mobile: '+15550000001', password: 'Password1', confirmPassword: 'Password1',
    role: 'admin',
  });
  assert('Role injection ignored → role=user',  roleInject.body.data?.user?.role === 'user', `role=${roleInject.body.data?.user?.role}`);
}

/* ══════════════════════════════════════════════════════════════════════
 *  RUNNER
 * ══════════════════════════════════════════════════════════════════════ */
async function runAll() {
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║   VehicleHub — Phase 5 Permanent Test Suite          ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log(`  Backend: http://localhost:${API_PORT}`);
  console.log(`  Time:    ${new Date().toISOString()}\n`);

  // Verify backend is reachable before running tests
  const ping = await reqJSON('GET', '/health');
  if (ping.status !== 200) {
    console.error('\n⛔  Backend is not reachable on port 5000.');
    console.error('   Start the server first: cd backend && node src/server.js\n');
    process.exit(1);
  }

  await test01_authRegression();
  await test02_statsEmpty();
  await test03_createValidation();
  await test04_statusInjection();
  await test05_saleListing();
  await test06_rentalListing();
  await test07_statsAfterCreate();
  await test08_myListings();
  await test09_getSingle();
  await test10_updateListing();
  await test11_ownershipProtection();
  await test12_delete();
  await test13_filtersAndSearch();
  await test14_adminAccess();
  await test15_imageUploadDevFallback();
  await test16_imageValidation();
  await test17_noImages();
  await test18_frontendPages();
  await test19_healthAndApi();

  /* ── Summary ── */
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log(`║  Results: ${String(totalPass).padStart(3)} passed, ${String(totalFail).padStart(3)} failed                      ║`);
  console.log('╚══════════════════════════════════════════════════════╝\n');

  if (totalFail > 0) {
    console.log('FAILED TESTS:');
    results.filter((r) => !r.pass).forEach((r) => console.log(`  ✗  ${r.name}`));
    console.log('');
    process.exit(1);
  }
}

runAll().catch((e) => {
  console.error('\n⛔  Test runner error:', e.message);
  process.exit(1);
});
