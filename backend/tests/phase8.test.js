/**
 * Phase 8 - Rental Request System Test Suite
 * Tests customer, owner, and admin rental request workflows
 */

const http = require('http');
const mongoose = require('mongoose');

const API_PORT = 5000;
const API_BASE = '/api/v1';

let customerToken = '';
let ownerToken = '';
let adminToken = '';
let listingId = '';
let rentalRequestId = '';
let requestCounter = 0;

const results = [];
let totalPass = 0;
let totalFail = 0;

// Connect to MongoDB before running tests
const User = require('../src/models/User');
const jwt = require('jsonwebtoken');

let dbConnected = false;

async function connectDB() {
  if (!dbConnected) {
    await mongoose.connect('mongodb://localhost:27017/vehiclehub');
    dbConnected = true;
    console.log('Connected to MongoDB');
  }
}

function reqJSON(method, path, body, token) {
  return new Promise((resolve) => {
    const payload = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: 'localhost',
      port: API_PORT,
      path: API_BASE + path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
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

async function registerUser(name, email, password, role = 'user') {
  // For admin users, create directly in DB (security feature: users can't self-admin)
  if (role === 'admin') {
    await connectDB();
    const adminUser = await User.create({
      name,
      email,
      mobile: '+15550009999',
      password,
      role: 'admin',
      isActive: true,
    });
    return {
      success: true,
      token: jwt.sign({ sub: adminUser._id.toString() }, 'change_this_to_a_strong_random_secret_before_production', {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      }),
      user: adminUser.toSafeObject(),
    };
  }

  const response = await reqJSON('POST', '/auth/register', {
    name,
    email,
    mobile: '+15550009999',
    password,
    confirmPassword: password,
  });
  return {
    success: response.status === 201,
    token: response.body.data?.token,
    user: response.body.data?.user,
  };
}

async function createListing(token, listingData) {
  const response = await reqJSON('POST', '/listings', listingData, token);
  return {
    success: response.status === 201,
    listingId: response.body.data?.listing?._id,
    listing: response.body.data?.listing,
  };
}

async function test01_customerRegistration() {
  section('01 — Customer Registration');
  const r = await registerUser('Customer User', `cust_${Date.now()}@vh-test.local`, 'TestPass123!');
  assert('Customer registers successfully', r.success, `status=${r.success ? 201 : r.status}`);
  assert('Customer gets token', Boolean(r.token));
  customerToken = r.token;
}

async function test02_ownerRegistration() {
  section('02 — Owner Registration');
  const r = await registerUser('Owner User', `owner_${Date.now()}@vh-test.local`, 'TestPass123!');
  assert('Owner registers successfully', r.success, `status=${r.success ? 201 : r.status}`);
  assert('Owner gets token', Boolean(r.token));
  ownerToken = r.token;
}

async function test03_adminRegistration() {
  section('03 — Admin Registration');
  const r = await registerUser('Admin User', `admin_${Date.now()}@vh-test.local`, 'AdminPass123!', 'admin');
  assert('Admin registers successfully', r.success, `status=${r.success ? 201 : r.status}`);
  assert('Admin gets token', Boolean(r.token));
  assert('Admin role is admin', r.user?.role === 'admin');
  adminToken = r.token;
}

async function test04_ownerCreatesListing() {
  section('04 — Owner Creates Rental Listing');
  const r = await createListing(ownerToken, {
    listingType: 'rent',
    category: 'Motorcycles',
    brand: 'Honda',
    model: 'CB500F',
    manufacturingYear: 2023,
    fuelType: 'Petrol',
    rentalPrice: 35,
    rentalPriceUnit: 'day',
    minimumRentalDuration: 1,
    location: { display: 'Miami, FL' },
    description: 'Well-maintained Honda CB500F for rent',
  });
  assert('Owner creates rental listing', r.success, `status=${r.success ? 201 : r.status}`);
  assert('Listing type is rent', r.listing?.listingType === 'rent');
  listingId = r.listingId;
}

async function test05_customerCreatesRentalRequest() {
  section('05 — Customer Creates Rental Request');
  const today = new Date();
  const startDay = 10 + requestCounter * 10;
  const endDay = 15 + requestCounter * 10;
  const startDate = new Date(today.getFullYear(), today.getMonth(), startDay).toISOString().split('T')[0];
  const endDate = new Date(today.getFullYear(), today.getMonth(), endDay).toISOString().split('T')[0];
  requestCounter++;

  const r = await reqJSON('POST', '/rental-requests', {
    listingId,
    startDate,
    endDate,
    message: 'I would like to rent this motorcycle',
    specialRequests: 'Need child seat',
  }, customerToken);
  
  if (r.status !== 201) {
    console.log(`DEBUG: Response status=${r.status}, body=${JSON.stringify(r.body)}`);
  }
  
  assert('Customer creates rental request', r.status === 201, `status=${r.status}`);
  assert('Request status is pending', r.body.data?.status === 'pending');
  rentalRequestId = r.body.data?.id;
}

async function test06_customerCannotCreateForOwnListing() {
  section('06 — Customer Cannot Create Request for Own Listing');
  const today = new Date();
  const startDay = 20 + requestCounter * 10;
  const endDay = 25 + requestCounter * 10;
  const startDate = new Date(today.getFullYear(), today.getMonth(), startDay).toISOString().split('T')[0];
  const endDate = new Date(today.getFullYear(), today.getMonth(), endDay).toISOString().split('T')[0];
  requestCounter++;

  const r = await reqJSON('POST', '/rental-requests', {
    listingId,
    startDate,
    endDate,
    message: 'This should fail',
  }, ownerToken);
  assert('Owner cannot create request for own listing', r.status === 403, `status=${r.status}`);
}

async function test07_ownerViewsRequests() {
  section('07 — Owner Views Rental Requests');
  const r = await reqJSON('GET', '/rental-requests/owner', null, ownerToken);
  assert('Owner can view requests', r.status === 200, `status=${r.status}`);
  assert('Owner sees requests', Array.isArray(r.body.data?.rentalRequests));
}

async function test08_ownerAcceptsRequest() {
  section('08 — Owner Accepts Rental Request');
  const r = await reqJSON('PATCH', `/rental-requests/${rentalRequestId}/accept`, { note: 'Looks good to me' }, ownerToken);
  if (r.status !== 200) {
    console.log(`DEBUG test08: status=${r.status}, body=${JSON.stringify(r.body)}`);
  }
  assert('Owner accepts request', r.status === 200, `status=${r.status}`);
  assert('Status is accepted_by_owner', r.body.data?.status === 'accepted_by_owner');
  assert('Decision source recorded', Boolean(r.body.data?.decisionSource));
  assert('Decision time recorded', Boolean(r.body.data?.decisionAt));
}

async function test09_adminConfirmsRequest() {
  section('09 — Admin Confirms Request');
  const r = await reqJSON('PATCH', `/admin/rental-requests/${rentalRequestId}/confirm`, { note: 'Confirmed by admin' }, adminToken);
  if (r.status !== 200) {
    console.log(`DEBUG test09: status=${r.status}, body=${JSON.stringify(r.body)}`);
  }
  assert('Admin confirms request', r.status === 200, `status=${r.status}`);
  assert('Status is confirmed', r.body.data?.status === 'confirmed');
}

async function test10_customerViewsOwnRequests() {
  section('10 — Customer Views Own Requests');
  const r = await reqJSON('GET', '/rental-requests/customer', null, customerToken);
  assert('Customer can view requests', r.status === 200, `status=${r.status}`);
  assert('Customer sees requests', Array.isArray(r.body.data?.rentalRequests));
}

async function test11_ownerBlocksDates() {
  section('11 — Owner Blocks Dates');
  // Use dates that don't conflict with the rental request (Dec 10-15 from test 05)
  const r = await reqJSON('POST', `/availability/${listingId}/block`, {
    blockedDates: [
      { startDate: '2026-12-20', endDate: '2026-12-22' },
      { startDate: '2026-12-25', endDate: '2026-12-27' },
    ],
  }, ownerToken);
  assert('Owner blocks dates', r.status === 200, `status=${r.status}`);
  assert('Dates blocked', Array.isArray(r.body.data?.blockedDates) && r.body.data.blockedDates.length === 2);
}

async function test12_ownerUnblocksDates() {
  section('12 — Owner Unblocks Dates');
  const r = await reqJSON('POST', `/availability/${listingId}/unblock`, {
    datesToUnblock: [{ startDate: '2026-12-20', endDate: '2026-12-22' }],
  }, ownerToken);
  assert('Owner unblocks dates', r.status === 200, `status=${r.status}`);
}

async function test13_ownerPausesListing() {
  section('13 — Owner Pauses Listing');
  const r = await reqJSON('PATCH', `/availability/${listingId}/pause`, {}, ownerToken);
  assert('Owner pauses listing', r.status === 200, `status=${r.status}`);
  assert('Listing is paused', r.body.data?.status === 'unavailable');
}

async function test14_ownerResumesListing() {
  section('14 — Owner Resumes Listing');
  const r = await reqJSON('PATCH', `/availability/${listingId}/resume`, {}, ownerToken);
  assert('Owner resumes listing', r.status === 200, `status=${r.status}`);
  assert('Listing is not paused', r.body.data?.status === 'approved');
}

async function test15_adminSendsMessage() {
  section('15 — Admin Sends Message');
  const r = await reqJSON('POST', `/admin/rental-requests/${rentalRequestId}/message-to-owner`, {
    message: 'Request received, reviewing availability',
  }, adminToken);
  if (r.status !== 200) {
    console.log(`DEBUG test15: status=${r.status}, body=${JSON.stringify(r.body)}`);
  }
  assert('Admin sends message', r.status === 200, `status=${r.status}`);
  assert('Communication recorded', Array.isArray(r.body.data?.communicationHistory));
}

async function test16_securityInvalidStatusTransition() {
  section('16 — Security: Invalid Status Transition');
  // Try to access admin route as customer (should be denied)
  const r = await reqJSON('GET', '/admin/rental-requests', null, customerToken);
  assert('Customer cannot access admin routes', r.status === 403, `status=${r.status}`);
}

async function test17_adminRejectsRequest() {
  section('17 — Admin Rejects Request');
  const today = new Date();
  const startDay = 10 + requestCounter * 10;
  const endDay = 15 + requestCounter * 10;
  const startDate = new Date(today.getFullYear(), today.getMonth(), startDay).toISOString().split('T')[0];
  const endDate = new Date(today.getFullYear(), today.getMonth(), endDay).toISOString().split('T')[0];
  requestCounter++;

  const createR = await reqJSON('POST', '/rental-requests', {
    listingId,
    startDate,
    endDate,
    message: 'Testing rejection',
  }, customerToken);

  if (createR.status === 201) {
    const newRequestId = createR.body.data?.id;
    const rejectR = await reqJSON('PATCH', `/admin/rental-requests/${newRequestId}/reject`, {
      rejectionReason: 'Not available',
    }, adminToken);
    assert('Admin rejects request', rejectR.status === 200, `status=${rejectR.status}`);
    assert('Status is rejected_by_owner', rejectR.body.data?.status === 'rejected_by_owner');
  } else {
    assert('Create test request for rejection', false, 'skipped');
  }
}

async function test18_ownerCancelsRequest() {
  section('18 — Owner Cancels Request');
  const today = new Date();
  const startDay = 10 + requestCounter * 10;
  const endDay = 15 + requestCounter * 10;
  const startDate = new Date(today.getFullYear(), today.getMonth(), startDay).toISOString().split('T')[0];
  const endDate = new Date(today.getFullYear(), today.getMonth(), endDay).toISOString().split('T')[0];
  requestCounter++;

  const createR = await reqJSON('POST', '/rental-requests', {
    listingId,
    startDate,
    endDate,
    message: 'Testing cancellation',
  }, customerToken);

  if (createR.status === 201) {
    const newRequestId = createR.body.data?.id;
    const cancelR = await reqJSON('DELETE', `/rental-requests/${newRequestId}/cancel`, {
      reason: 'Customer cancelled',
    }, customerToken);
    assert('Customer cancels request', cancelR.status === 200, `status=${cancelR.status}`);
    assert('Status is cancelled', cancelR.body.data?.status === 'cancelled');
  } else {
    assert('Create test request for cancellation', false, 'skipped');
  }
}

async function test19_adminViewsAllRequests() {
  section('19 — Admin Views All Requests');
  const r = await reqJSON('GET', '/admin/rental-requests', null, adminToken);
  assert('Admin can view all requests', r.status === 200, `status=${r.status}`);
  assert('Admin sees requests', Array.isArray(r.body.data?.rentalRequests));
}

async function runTests() {
  // Clean up test data before starting
  await connectDB();
  await mongoose.connection.db.collection('users').deleteMany({ email: { $regex: /vh-test\.local/ } });
  await mongoose.connection.db.collection('listings').deleteMany({ 'location.display': 'Miami, FL' });
  await mongoose.connection.db.collection('rentalrequests').deleteMany({});
  console.log('Test data cleaned up');
  
  // Close DB connection after cleanup
  await mongoose.connection.close();
  dbConnected = false;
  console.log('DB connection closed after cleanup');

  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║   VehicleHub — Phase 8 Rental Request Test Suite    ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log(`  Backend: http://localhost:${API_PORT}`);
  console.log(`  Time:    ${new Date().toISOString()}`);
  console.log('');

  try {
    await test01_customerRegistration();
    await test02_ownerRegistration();
    await test03_adminRegistration();
    await test04_ownerCreatesListing();
    await test05_customerCreatesRentalRequest();
    await test06_customerCannotCreateForOwnListing();
    await test07_ownerViewsRequests();
    await test08_ownerAcceptsRequest();
    await test09_adminConfirmsRequest();
    await test10_customerViewsOwnRequests();
    await test11_ownerBlocksDates();
    await test12_ownerUnblocksDates();
    await test13_ownerPausesListing();
    await test14_ownerResumesListing();
    await test15_adminSendsMessage();
    await test16_securityInvalidStatusTransition();
    await test17_adminRejectsRequest();
    await test18_ownerCancelsRequest();
    await test19_adminViewsAllRequests();

    console.log('');
    console.log('╔══════════════════════════════════════════════════════╗');
    console.log(`║  Results:  ${totalPass.toString().padStart(3)} passed,  ${totalFail.toString().padStart(3)} failed                      ║`);
    console.log('╚══════════════════════════════════════════════════════╝');

    // Close DB connection before exit
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(totalFail > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test suite error:', err);
    // Close DB connection on error
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close().catch(() => {});
    }
    process.exit(1);
  }
}

runTests();
