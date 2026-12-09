'use strict';

const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const Listing = require('../models/Listing');

const removeLocationCoordinates = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not defined');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const collectionExists = await mongoose.connection.db
      .listCollections({ name: Listing.collection.name }, { nameOnly: true })
      .hasNext();

    if (!collectionExists) {
      console.log('Listings collection does not exist; no coordinates to remove.');
      return;
    }

    const indexes = await Listing.collection.indexes();
    const coordinateIndex = indexes.find(
      (index) => index.key['location.coordinates'] === '2dsphere'
    );

    if (coordinateIndex) {
      await Listing.collection.dropIndex(coordinateIndex.name);
    }

    const result = await Listing.collection.updateMany(
      { 'location.coordinates': { $exists: true } },
      { $unset: { 'location.coordinates': '' } }
    );

    console.log(`Removed coordinates from ${result.modifiedCount} listing(s).`);
  } finally {
    await mongoose.disconnect();
  }
};

removeLocationCoordinates().catch((error) => {
  console.error('Failed to remove listing coordinates:', error.message);
  process.exitCode = 1;
});
