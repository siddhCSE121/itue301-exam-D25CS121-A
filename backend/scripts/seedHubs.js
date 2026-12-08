require('dotenv').config();
const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const Hub = require('../models/Hub');

const hubs = [
  {
    name: 'Satellite Hub',
    city: 'Ahmedabad',
    pincode: '380015',
    isOperational: true,
  },
  {
    name: 'Alkapuri Hub',
    city: 'Vadodara',
    pincode: '390007',
    isOperational: true,
  },
  {
    name: 'Adajan Hub',
    city: 'Surat',
    pincode: '395009',
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDatabase();

    for (const hub of hubs) {
      await Hub.updateOne(
        { pincode: hub.pincode },
        { $setOnInsert: hub },
        { upsert: true, runValidators: true },
      );
    }

    console.log('Local database now has the three required seed hubs.');
  } finally {
    await mongoose.disconnect();
  }
}

seedHubs().catch((error) => {
  console.error('Hub seeding failed:', error.message);
  process.exitCode = 1;
});
