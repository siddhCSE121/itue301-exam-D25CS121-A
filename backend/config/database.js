const mongoose = require('mongoose');

async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is missing. Copy .env.example to .env and set it.');
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to the local MongoDB database.');
}

module.exports = connectDatabase;
