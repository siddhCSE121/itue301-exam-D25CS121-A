const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDatabase = require('./config/database');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
require('./listeners/notificationListener');

const app = express();
const PORT = process.env.PORT || 5000;

// NodeCache controls API freshness; avoid browser ETag revalidation returning body-less 304s.
app.set('etag', false);
app.use(requestLogger);
app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (_req, res) => {
  res.json({ success: true, message: 'SwiftParcel API is running.' });
});
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use(notFound);
app.use(errorHandler);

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
