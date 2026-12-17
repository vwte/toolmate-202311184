'use strict';

const { unauthorized, forbidden, asyncHandler } = require('../utils/errors');

/** F1: identifies the caller from the "Authorization: Bearer <token>" header. */
function requireAuth(store) {
  return asyncHandler(async (req, res, next) => {
    const header = req.get('authorization') || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) throw unauthorized('Missing bearer token');
    const user = await store.findOne('users', { token });
    if (!user) throw unauthorized('Invalid token');
    req.user = user;
    next();
  });
}

/** F1 / QR-03: blocks F2-F6 for residents whose status is not Verified. */
function requireVerified(req, res, next) {
  if (req.user.status !== 'Verified') {
    return next(forbidden('Resident is not verified'));
  }
  return next();
}

/** Only the neighbourhood admin may verify residents. */
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') return next(forbidden('Admin only'));
  return next();
}

module.exports = { requireAuth, requireVerified, requireAdmin };
