'use strict';

// F6 Return Inspection, Dispute & Rating (owner: Wesam Al Naimat)
const express = require('express');
const { badRequest, forbidden, notFound, conflict, asyncHandler } = require('../utils/errors');

const CONDITIONS = ['Good', 'Damaged'];

/** QO-07: a return needs a known condition, a 1-5 rating, and a note when damaged. */
function validateReturn(body) {
  const errors = [];
  if (!CONDITIONS.includes(body.condition)) errors.push('condition');
  if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) errors.push('rating');
  if (body.condition === 'Damaged' && (typeof body.note !== 'string' || body.note.trim() === '')) errors.push('note');
  return errors;
}

function returnRouter(store) {
  const router = express.Router();

  router.post('/:id/return', asyncHandler(async (req, res) => {
    const booking = await store.findOne('bookings', { _id: req.params.id });
    if (!booking) throw notFound('Booking not found');
    if (booking.ownerId !== req.user._id) throw forbidden('Only the owner inspects the return');
    if (booking.status !== 'CheckedOut') throw conflict(`Booking is ${booking.status}`);
    const errors = validateReturn(req.body);
    if (errors.length > 0) throw badRequest('Invalid return', { fields: errors });

    const updated = await store.update('bookings', booking._id, {
      status: req.body.condition === 'Good' ? 'Completed' : 'Disputed',
      returnCondition: req.body.condition,
      rating: req.body.rating,
      returnNote: req.body.note || '',
      returnedAt: new Date().toISOString(),
    });
    res.json({ id: updated._id, status: updated.status });
  }));

  return router;
}

module.exports = { returnRouter, validateReturn };
