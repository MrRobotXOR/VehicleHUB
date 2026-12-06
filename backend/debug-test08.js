const http = require('http');
const mongoose = require('mongoose');

const API_PORT = 5000;
const API_BASE = '/api/v1';

let ownerToken = '';
let listingId = '';
let rentalRequestId = '';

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

async function main() {
  await mongoose.connect('mongodb://localhost:27017/vehiclehub');
  console.log('Connected to MongoDB');

  // Register owner
  const ownerRes = await reqJSON('POST', '/auth/register', {
    name: 'Debug Owner',
    email: `debug_owner_${Date.now()}@vh-test.local`,
    mobile: '+15550000002',
    password: 'TestPass123!',
    confirmPassword: 'TestPass123!',
  });
  console.log('Owner registered:', ownerRes.status);
  ownerToken = ownerRes.body.data?.token;

  // Create listing
  const listingRes = await reqJSON('POST', '/listings', {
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
  }, ownerToken);
  console.log('Listing created:', listingRes.status);
  listingId = listingRes.body.data?.listing?._id;

  // Register customer
  const custRes = await reqJSON('POST', '/auth/register', {
    name: 'Debug Customer',
    email: `debug_cust_${Date.now()}@vh-test.local`,
    mobile: '+15550000001',
    password: 'TestPass123!',
    confirmPassword: 'TestPass123!',
  });
  console.log('Customer registered:', custRes.status);
  const customerToken = custRes.body.data?.token;

  // Create rental request
  const today = new Date();
  const startDate = new Date(today.getFullYear(), today.getMonth(), 10).toISOString().split('T')[0];
  const endDate = new Date(today.getFullYear(), today.getMonth(), 15).toISOString().split('T')[0];

  const rentalRes = await reqJSON('POST', '/rental-requests', {
    listingId,
    startDate,
    endDate,
    message: 'I would like to rent this motorcycle',
  }, customerToken);
  console.log('Rental request created:', rentalRes.status);
  console.log('Rental response:', JSON.stringify(rentalRes.body, null, 2));
  rentalRequestId = rentalRes.body.data?._id;
  console.log('Rental request ID:', rentalRequestId);

  // Accept as owner
  const acceptRes = await reqJSON('PATCH', `/rental-requests/${rentalRequestId}/accept`, { note: 'Looks good' }, ownerToken);
  console.log('Accept request result:', acceptRes.status);
  console.log('Accept response body:', JSON.stringify(acceptRes.body, null, 2));

  await mongoose.disconnect();
}

main().catch(console.error);
