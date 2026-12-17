'use strict';

const express = require('express');
const { HttpError } = require('./utils/errors');
const { requireAuth, requireVerified } = require('./middleware/auth');
const { verificationRouter } = require('./features/verification');
const { listingRouter } = require('./features/listing');
const { searchRouter } = require('./features/search');
const { bookingRouter } = require('./features/booking');
const { handoverRouter } = require('./features/handover');
const { returnRouter } = require('./features/return');

/** Builds the Express app around a store (MongoDB in production, in-memory in tests). */
function createApp(store) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  const auth = requireAuth(store);
  const verified = [auth, requireVerified];

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/users', verificationRouter(store, auth));
  app.use('/api/tools', searchRouter(store)); // public GET (F3)
  app.use('/api/tools', verified, listingRouter(store)); // POST/PUT/DELETE (F2)
  app.use('/api/bookings', verified, bookingRouter(store), handoverRouter(store), returnRouter(store));

  app.use((req, res) => res.status(404).json({ error: 'NOT_FOUND', message: 'Route not found' }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.code, message: err.message, ...err.details });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'BAD_REQUEST', message: 'Malformed JSON' });
    }
    return res.status(500).json({ error: 'INTERNAL', message: 'Unexpected error' });
  });

  return app;
}

module.exports = { createApp };
