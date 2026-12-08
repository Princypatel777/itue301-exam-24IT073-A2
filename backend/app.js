const express = require('express');
const cors = require('cors');

const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// 1. Request logger
app.use(requestLogger);

// 2. Body parser
app.use(express.json());

// 3. CORS
app.use(cors());

// 4. API routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 5. 404 handler
app.use(notFoundHandler);

// 6. Global error handler
app.use(errorHandler);

module.exports = app;
