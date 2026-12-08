const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDatabase = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (_req, res) => {
  res.json({ success: true, message: 'SwiftParcel API is running.' });
});

async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`SwiftParcel API listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start SwiftParcel API:', error.message);
    process.exitCode = 1;
  }
}

startServer();
