const mongoose = require('mongoose');
const Listing = require('./src/models/Listing');

async function main() {
  await mongoose.connect('mongodb://localhost:27017/vehiclehub');
  console.log('Connected to MongoDB');

  // Find all rental listings
  const listings = await Listing.find({ listingType: 'rent' }).lean();
  console.log('Found', listings.length, 'rental listings');
  listings.forEach(l => {
    console.log('- Listing:', l._id, 'Status:', l.status, 'Type:', l.listingType);
  });

  await mongoose.disconnect();
}

main().catch(console.error);
