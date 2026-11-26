const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const higherEdRoutes = require('./routes/higherEdRoutes');
const adminRoutes = require('./routes/adminRoutes');
const companyRoutes = require('./routes/companyRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Serve uploaded files securely
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Serve client static files
app.use(express.static(path.join(__dirname, '../client')));

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api', higherEdRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api', notificationRoutes);

// Health check & Keep-Alive endpoint (Engineered for UptimeRobot and Render Blueprint)
// Actively executes an admin ping against MongoDB Atlas to prevent cluster pausing,
// prevent socket idling/disconnects, and keep the Render web service warm 24/7.
const healthCheckHandler = async (req, res) => {
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  const dbState = mongoose.connection.readyState;
  const isConnected = dbState === 1;

  let pingLatencyMs = null;
  let dbError = null;

  if (isConnected && mongoose.connection.db) {
    try {
      const start = Date.now();
      await mongoose.connection.db.admin().ping();
      pingLatencyMs = Date.now() - start;
    } catch (err) {
      dbError = err.message;
    }
  }

  const isHealthy = isConnected && !dbError;

  const responsePayload = {
    status: isHealthy ? 'healthy' : 'degraded',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    system: 'CareerCompass API',
    database: {
      status: stateMap[dbState] || 'unknown',
      readyState: dbState,
      pingLatency: pingLatencyMs !== null ? `${pingLatencyMs}ms` : null,
      error: dbError
    }
  };

  return res.status(isHealthy ? 200 : 503).json(responsePayload);
};

// Mount across common health/ping paths for maximum compatibility with monitoring services
app.get(['/api/health', '/health', '/api/ping', '/ping'], healthCheckHandler);

// Centralized Error Handler
app.use(errorHandler);

module.exports = app;
