/**
 * Phase 9 - Advanced Search, Location Discovery, and Maps Test Suite
 * Tests search functionality, location suggestions, nearby discovery, and brand filters
 */

const http = require('http');
const mongoose = require('mongoose');

const API_PORT = 5000;
const API_BASE = '/api/v1';

let adminToken = '';
let ownerToken = '';
let listingId1 = '';
let listingId2 = '';
let rentalListingId = '';

const results = [];
let totalPass = 0;
let totalFail = 0;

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

async function registerAdmin(name, email, password) {
  await connectDB();
  const User = require('../src/models/User');
  const jwt = require('jsonwebtoken');
  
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

async function registerOwner(name, email, password) {
  const response = await reqJSON('POST', '/auth/register', {
    name,
    email,
    mobile: '+15550009999',
    password,
    confirmPassword: password,
  });
  return {
    success: response.status === 201,
    token: response.body?.data?.token,
    user: response.body?.data?.user,
  };
}

async function createSaleListing(token, listingData) {
  const response = await reqJSON('POST', '/listings', listingData, token);
  return {
    success: response.status === 201,
    listingId: response.body?.data?.listing?._id,
    listing: response.body?.data?.listing,
  };
}

async function createRentalListing(token, listingData) {
  const response = await reqJSON('POST', '/listings', listingData, token);
  return {
    success: response.status === 201,
    listingId: response.body?.data?.listing?._id,
    listing: response.body?.data?.listing,
  };
}

async function approveListing(listingId, token) {
  const response = await reqJSON('PATCH', `/admin/listings/${listingId}/approve`, { note: 'Approved by test suite' }, token);
  return response;
}

async function test01_searchBuyWithKeyword() {
  section('01 — Search buy with keyword');
  
  const r = await reqJSON('GET', '/search/buy?q=Toyota', null, adminToken);
  assert('Search buy with keyword returns 200', r.status === 200, `status=${r.status}`);
  assert('Response has data.listings', Array.isArray(r.body?.data?.listings));
  assert('Response has pagination', Boolean(r.body?.data?.pagination));
}

async function test02_searchBuyWithCategory() {
  section('02 — Search buy with category filter');
  
  const r = await reqJSON('GET', '/search/buy?category=Cars', null, adminToken);
  assert('Search by category returns 200', r.status === 200, `status=${r.status}`);
  if (r.body?.data?.listings?.length > 0) {
    assert('All results have category Cars', r.body.data.listings.every(l => l.category === 'Cars'));
  }
}

async function test03_searchBuyWithBrand() {
  section('03 — Search buy with brand filter');
  
  const r = await reqJSON('GET', '/search/buy?category=Cars&brand=Honda', null, adminToken);
  assert('Search by brand returns 200', r.status === 200, `status=${r.status}`);
  if (r.body?.data?.listings?.length > 0) {
    assert('All results have brand Honda', r.body.data.listings.every(l => l.brand === 'Honda'));
  }
}

async function test04_searchBuyWithPriceRange() {
  section('04 — Search buy with price range');
  
  const r = await reqJSON('GET', '/search/buy?minPrice=20000&maxPrice=50000', null, adminToken);
  assert('Search by price range returns 200', r.status === 200, `status=${r.status}`);
  if (r.body?.data?.listings?.length > 0) {
    const allInRange = r.body.data.listings.every(l => 
      l.sellingPrice >= 20000 && l.sellingPrice <= 50000
    );
    assert('All results in price range', allInRange);
  }
}

async function test05_searchBuyWithYearRange() {
  section('05 — Search buy with year range');
  
  const r = await reqJSON('GET', '/search/buy?yearMin=2020&yearMax=2023', null, adminToken);
  assert('Search by year range returns 200', r.status === 200, `status=${r.status}`);
  if (r.body?.data?.listings?.length > 0) {
    const allInRange = r.body.data.listings.every(l => 
      l.manufacturingYear >= 2020 && l.manufacturingYear <= 2023
    );
    assert('All results in year range', allInRange);
  }
}

async function test06_searchBuyWithFuelType() {
  section('06 — Search buy with fuel type');
  
  const r = await reqJSON('GET', '/search/buy?category=Cars&fuel=Petrol', null, adminToken);
  assert('Search by fuel type returns 200', r.status === 200, `status=${r.status}`);
  if (r.body?.data?.listings?.length > 0) {
    assert('All results have fuel type Petrol', r.body.data.listings.every(l => l.fuelType === 'Petrol'));
  }
}

async function test07_searchBuyWithTransmission() {
  section('07 — Search buy with transmission');
  
  const r = await reqJSON('GET', '/search/buy?category=Cars&transmission=Automatic', null, adminToken);
  assert('Search by transmission returns 200', r.status === 200, `status=${r.status}`);
  if (r.body?.data?.listings?.length > 0) {
    assert('All results have transmission Automatic', r.body.data.listings.every(l => l.transmission === 'Automatic'));
  }
}

async function test08_searchBuyWithLocation() {
  section('08 — Search buy with location filters');
  
  const r = await reqJSON('GET', '/search/buy?category=Cars&state=Texas&city=Austin', null, adminToken);
  assert('Search by location returns 200', r.status === 200, `status=${r.status}`);
  if (r.body?.data?.listings?.length > 0) {
    const allInLocation = r.body.data.listings.every(l => 
      l.location?.state === 'Texas' && l.location?.city === 'Austin'
    );
    assert('All results in location', allInLocation);
  }
}

async function test09_searchBuySorting() {
  section('09 — Search buy sorting');
  
  // Price ascending
  const priceAsc = await reqJSON('GET', '/search/buy?category=Cars&sort=price_asc', null, adminToken);
  assert('Sort by price_asc returns 200', priceAsc.status === 200, `status=${priceAsc.status}`);
  
  // Price descending
  const priceDesc = await reqJSON('GET', '/search/buy?category=Cars&sort=price_desc', null, adminToken);
  assert('Sort by price_desc returns 200', priceDesc.status === 200, `status=${priceDesc.status}`);
  
  // Year descending
  const yearDesc = await reqJSON('GET', '/search/buy?category=Cars&sort=year_desc', null, adminToken);
  assert('Sort by year_desc returns 200', yearDesc.status === 200, `status=${yearDesc.status}`);
}

async function test10_searchBuyPagination() {
  section('10 — Search buy pagination');
  
  const r = await reqJSON('GET', '/search/buy?category=Cars&page=1&limit=2', null, adminToken);
  assert('Pagination returns 200', r.status === 200, `status=${r.status}`);
  assert('Returns paginated results', Array.isArray(r.body?.data?.listings));
  assert('Results count matches limit', r.body.data.listings.length <= 2);
  assert('Pagination metadata present', Boolean(r.body?.data?.pagination?.total));
  assert('Pagination metadata present', Boolean(r.body?.data?.pagination?.page));
  assert('Pagination metadata present', Boolean(r.body?.data?.pagination?.limit));
  assert('Pagination totalPages present', Boolean(r.body?.data?.pagination?.totalPages));
}

async function test11_searchRentWithKeyword() {
  section('11 — Search rent with keyword');
  
  const r = await reqJSON('GET', '/search/rent?q=Honda', null, adminToken);
  assert('Search rent with keyword returns 200', r.status === 200, `status=${r.status}`);
  assert('Response has data.listings', Array.isArray(r.body?.data?.listings));
}

async function test12_searchRentWithCategory() {
  section('12 — Search rent with category');
  
  const r = await reqJSON('GET', '/search/rent?category=Motorcycles', null, adminToken);
  assert('Search rent by category returns 200', r.status === 200, `status=${r.status}`);
}

async function test13_searchRentWithPriceRange() {
  section('13 — Search rent with price range');
  
  const r = await reqJSON('GET', '/search/rent?minPrice=20&maxPrice=100', null, adminToken);
  assert('Search rent by price returns 200', r.status === 200, `status=${r.status}`);
}

async function test14_searchRentWithPriceUnit() {
  section('14 — Search rent with price unit');
  
  const r = await reqJSON('GET', '/search/rent?rentalPriceUnit=day', null, adminToken);
  assert('Search rent by price unit returns 200', r.status === 200, `status=${r.status}`);
  if (r.body?.data?.listings?.length > 0) {
    assert('All results have rentalPriceUnit day', r.body.data.listings.every(l => l.rentalPriceUnit === 'day'));
  }
}

async function test15_searchRentLocation() {
  section('15 — Search rent with location');
  
  const r = await reqJSON('GET', '/search/rent?category=Motorcycles&state=Florida', null, adminToken);
  assert('Search rent by location returns 200', r.status === 200, `status=${r.status}`);
}

async function test16_searchRentSorting() {
  section('16 — Search rent sorting');
  
  const priceAsc = await reqJSON('GET', '/search/rent?category=Motorcycles&sort=price_asc', null, adminToken);
  assert('Rent sort by price_asc returns 200', priceAsc.status === 200, `status=${priceAsc.status}`);
  
  const priceDesc = await reqJSON('GET', '/search/rent?category=Motorcycles&sort=price_desc', null, adminToken);
  assert('Rent sort by price_desc returns 200', priceDesc.status === 200, `status=${priceDesc.status}`);
}

async function test17_locationSuggestions() {
  section('17 — Location suggestions');
  
  // Test with short query (should return empty)
  const short = await reqJSON('GET', '/search/locations?q=TX', null, adminToken);
  assert('Location suggestions with 2+ chars returns 200', short.status === 200, `status=${short.status}`);
  assert('Response has suggestions array', Array.isArray(short.body?.data?.suggestions));
  
  // Test with longer query
  const long = await reqJSON('GET', '/search/locations?q=Austin', null, adminToken);
  assert('Location suggestions with longer query returns 200', long.status === 200, `status=${long.status}`);
}

async function test18_nearbyDiscovery() {
  section('18 — Nearby discovery');
  
  // This is a placeholder for future geospatial implementation
  const r = await reqJSON('GET', '/search/nearby?lat=29.7604&lng=-95.3698', null, adminToken);
  assert('Nearby discovery returns 200', r.status === 200, `status=${r.status}`);
  assert('Response has data.listings', Array.isArray(r.body?.data?.listings));
  assert('Response has pagination', Boolean(r.body?.data?.pagination));
  assert('Nearby metadata present', Boolean(r.body?.data?.nearby));
}

async function test19_brandsByCategory() {
  section('19 — Brands by category');
  
  const r = await reqJSON('GET', '/search/brands?category=Cars', null, adminToken);
  assert('Brands by category returns 200', r.status === 200, `status=${r.status}`);
  assert('Response has brands array', Array.isArray(r.body?.data?.brands));
}

async function test20_brandsByMode() {
  section('20 — Brands by mode (sale/rent)');
  
  const saleBrands = await reqJSON('GET', '/search/brands?category=Cars&mode=sale', null, adminToken);
  assert('Brands by mode=sale returns 200', saleBrands.status === 200, `status=${saleBrands.status}`);
  
  const rentBrands = await reqJSON('GET', '/search/brands?category=Motorcycles&mode=rent', null, adminToken);
  assert('Brands by mode=rent returns 200', rentBrands.status === 200, `status=${rentBrands.status}`);
}

async function test21_combinedSearchFilters() {
  section('21 — Combined search filters');
  
  const r = await reqJSON(
    'GET', 
    '/search/buy?category=Cars&brand=Toyota&minPrice=15000&maxPrice=35000&yearMin=2018&yearMax=2022&fuel=Petrol&transmission=Automatic&state=Texas&city=Austin',
    null,
    adminToken
  );
  assert('Combined filters returns 200', r.status === 200, `status=${r.status}`);
  assert('Response has data.listings', Array.isArray(r.body?.data?.listings));
}

async function test22_unauthorizedSearch() {
  section('22 — Unauthorized search access');
  
  // Search endpoints should be publicly accessible (no auth required)
  const r = await reqJSON('GET', '/search/buy?q=Test', null);
  assert('Search without auth returns 200', r.status === 200, `status=${r.status}`);
}

async function test23_emptySearchResults() {
  section('23 — Empty search results');
  
  const r = await reqJSON('GET', '/search/buy?q=NOSUCHVEHICLEXYZ123', null, adminToken);
  assert('Search with no matches returns 200', r.status === 200, `status=${r.status}`);
  assert('Returns empty listings array', Array.isArray(r.body?.data?.listings));
  assert('Total is 0', r.body?.data?.pagination?.total === 0, `total=${r.body?.data?.pagination?.total}`);
}

async function test24_searchBuySoldExclusion() {
  section('24 — Search buy excludes sold listings');
  
  const r = await reqJSON('GET', '/search/buy?category=Cars', null, adminToken);
  assert('Search buy excludes sold', r.status === 200, `status=${r.status}`);
  // All returned listings should not be sold
  if (r.body?.data?.listings?.length > 0) {
    const allNotSold = r.body.data.listings.every(l => l.status !== 'sold');
    assert('No sold listings in results', allNotSold);
  }
}

async function test25_searchRentUnavailableExclusion() {
  section('25 — Search rent excludes unavailable listings');
  
  const r = await reqJSON('GET', '/search/rent?category=Motorcycles', null, adminToken);
  assert('Search rent returns 200', r.status === 200, `status=${r.status}`);
  // All returned listings should not be unavailable
  if (r.body?.data?.listings?.length > 0) {
    const allAvailable = r.body.data.listings.every(l => l.status !== 'unavailable');
    assert('No unavailable listings in results', allAvailable);
  }
}

async function runTests() {
  // Clean up test data before starting
  await connectDB();
  const User = require('../src/models/User');
  const Listing = require('../src/models/Listing');
  
  await User.deleteMany({ email: { $regex: /vh-test\.local/ } });
  await Listing.deleteMany({ 'location.display': { $in: ['Austin, TX', 'Miami, FL', 'San Diego, CA'] } });
  
  console.log('Test data cleaned up');
  console.log('');
  
  // Close DB connection to avoid hanging
  await mongoose.connection.close();
  dbConnected = false;
  console.log('DB connection closed after cleanup');
  
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║   VehicleHub — Phase 9 Search Test Suite             ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log(`  Backend: http://localhost:${API_PORT}`);
  console.log(`  Time:    ${new Date().toISOString()}`);
  console.log('');

  try {
    // Setup phase - register users and create listings
    section('Setup — Create test data');
    
    const admin = await registerAdmin('Admin Tester', `admin_${Date.now()}@vh-test.local`, 'AdminPass123!');
    assert('Admin registered', admin.success, 'role=admin');
    adminToken = admin.token;
    
    const owner = await registerOwner('Owner Tester', `owner_${Date.now()}@vh-test.local`, 'OwnerPass123!');
    assert('Owner registered', owner.success, `status=${owner.success ? 201 : 'failed'}`);
    ownerToken = owner.token;
    
    // Create sale listings
    const listing1 = await createSaleListing(ownerToken, {
      listingType: 'sale',
      category: 'Cars',
      brand: 'Toyota',
      model: 'Camry',
      variant: 'XLE',
      manufacturingYear: 2021,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      kilometresDriven: 25000,
      condition: 'Good',
      sellingPrice: 25000,
      isPriceNegotiable: true,
      location: { state: 'Texas', city: 'Austin', pinCode: '78701', display: 'Austin, TX' },
      description: 'Well maintained Toyota Camry',
    });
    assert('Sale listing 1 created', listing1.success, `status=${listing1.success ? 201 : 'failed'}`);
    listingId1 = listing1.listingId;
    
    const listing2 = await createSaleListing(ownerToken, {
      listingType: 'sale',
      category: 'Cars',
      brand: 'Honda',
      model: 'Civic',
      variant: 'EX',
      manufacturingYear: 2020,
      fuelType: 'Petrol',
      transmission: 'Automatic',
      kilometresDriven: 35000,
      condition: 'Fair',
      sellingPrice: 18000,
      isPriceNegotiable: false,
      location: { state: 'Texas', city: 'San Antonio', pinCode: '78201', display: 'San Antonio, TX' },
      description: 'Reliable Honda Civic',
    });
    assert('Sale listing 2 created', listing2.success, `status=${listing2.success ? 201 : 'failed'}`);
    listingId2 = listing2.listingId;
    
    // Create rental listing
    const rentalListing = await createRentalListing(ownerToken, {
      listingType: 'rent',
      category: 'Motorcycles',
      brand: 'Honda',
      model: 'CB500F',
      manufacturingYear: 2023,
      fuelType: 'Petrol',
      rentalPrice: 35,
      rentalPriceUnit: 'day',
      minimumRentalDuration: 1,
      location: { state: 'Florida', city: 'Miami', pinCode: '33101', display: 'Miami, FL' },
      description: 'Honda CB500F for rent',
    });
    assert('Rental listing created', rentalListing.success, `status=${rentalListing.success ? 201 : 'failed'}`);
    rentalListingId = rentalListing.listingId;
    
    // Approve listings for public search
    if (listingId1) {
      const approve1 = await approveListing(listingId1, adminToken);
      assert('Listing 1 approved', approve1.status === 200, `status=${approve1.status}`);
    }
    
    if (listingId2) {
      const approve2 = await approveListing(listingId2, adminToken);
      assert('Listing 2 approved', approve2.status === 200, `status=${approve2.status}`);
    }
    
    if (rentalListingId) {
      const approveRent = await approveListing(rentalListingId, adminToken);
      assert('Rental listing approved', approveRent.status === 200, `status=${approveRent.status}`);
    }
    
    // Close DB connection after setup to avoid hanging
    await mongoose.connection.close();
    dbConnected = false;
    console.log('');
    console.log('Setup complete - DB connection closed');
    console.log('');
    
    // Run actual search tests
    await test01_searchBuyWithKeyword();
    await test02_searchBuyWithCategory();
    await test03_searchBuyWithBrand();
    await test04_searchBuyWithPriceRange();
    await test05_searchBuyWithYearRange();
    await test06_searchBuyWithFuelType();
    await test07_searchBuyWithTransmission();
    await test08_searchBuyWithLocation();
    await test09_searchBuySorting();
    await test10_searchBuyPagination();
    await test11_searchRentWithKeyword();
    await test12_searchRentWithCategory();
    await test13_searchRentWithPriceRange();
    await test14_searchRentWithPriceUnit();
    await test15_searchRentLocation();
    await test16_searchRentSorting();
    await test17_locationSuggestions();
    await test18_nearbyDiscovery();
    await test19_brandsByCategory();
    await test20_brandsByMode();
    await test21_combinedSearchFilters();
    await test22_unauthorizedSearch();
    await test23_emptySearchResults();
    await test24_searchBuySoldExclusion();
    await test25_searchRentUnavailableExclusion();
    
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
