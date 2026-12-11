require('dotenv').config({ quiet: true });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./config/db');
const cache = require('./config/redis');
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/user');
const docsRoutes = require('./routes/docs');
const { asyncHandler, notFound, errorHandler } = require('./middleware/errors');

const app = express();

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(':method :url :status :response-time ms'));
}

// Also pinged by the keep-alive cron so the free MongoDB and Redis plans stay active
app.get('/healthcheck', asyncHandler(async (req, res) => {
  const started = Date.now();
  const status = { message: 'OK', uptime: process.uptime(), mongo: 'ok', redis: 'ok' };

  try {
    await connectDB();
    await mongoose.connection.db.admin().ping();
    await mongoose.connection.db.collection('companies').findOne({}, { projection: { _id: 1 } });
  } catch (err) {
    status.mongo = err.message;
  }
  try {
    await cache.ping();
  } catch (err) {
    status.redis = err.message;
  }

  const healthy = status.mongo === 'ok' && status.redis === 'ok';
  if (!healthy) status.message = 'DEGRADED';
  res.set('Cache-Control', 'no-store');
  res.status(healthy ? 200 : 503).send({ ...status, ms: Date.now() - started, timestamp: Date.now() });
}));

app.use('/apidocs', docsRoutes);

app.use(['/admin', '/user'], asyncHandler(async (req, res, next) => {
  await connectDB();
  next();
}));
app.use('/admin', adminRoutes);
app.use('/user', userRoutes);

app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  const port = process.env.PORT || 5000;
  connectDB()
    .then(() => app.listen(port, () => console.log(`Server started on port ${port}`)))
    .catch((err) => {
      console.error(`MongoDB connection failed: ${err.message}`);
      process.exit(1);
    });
}

module.exports = app;
