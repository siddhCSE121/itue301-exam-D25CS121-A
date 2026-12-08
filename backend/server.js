const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (_req, res) => {
  res.json({ success: true, message: 'SwiftParcel API is running.' });
});

app.listen(PORT, () => {
  console.log(`SwiftParcel API listening on port ${PORT}`);
});
