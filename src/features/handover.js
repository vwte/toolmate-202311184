'use strict';

// F5 PIN Handover (owner: Malik Sari)
const express = require('express');
const { badRequest, forbidden, notFound, conflict, locked, asyncHandler } = require('../utils/errors');

const MAX_ATTEMPTS = 3;
const PIN = /^\d{4}$/;

/** QO-03 / QR-05: exact 4-digit match; the handover locks on the 3rd wrong PIN. */
function handoverRouter(store) {
  const router = express.Router();

  router.post('/:id/handover', asyncHandler(async (req, res) => {
    const booking = await store.findOne('bookings', { _id: req.params.id });
    if (!booking) throw notFound('Booking not found');
    if (booking.ownerId !== req.user._id) throw forbidden('Only the owner confirms handover');
    if (booking.pinAttempts >= MAX_ATTEMPTS) throw locked('Handover locked after 3 wrong PINs');
    if (booking.status !== 'Approved') throw conflict(`Booking is ${booking.status}`);
    if (typeof req.body.pin !== 'string' || !PIN.test(req.body.pin)) throw badRequest('PIN must be 4 digits');

    if (req.body.pin !== booking.pin) {
      const attempts = booking.pinAttempts + 1;
      await store.update('bookings', booking._id, { pinAttempts: attempts });
      if (attempts >= MAX_ATTEMPTS) throw locked('Handover locked after 3 wrong PINs');
      throw badRequest('Wrong PIN', { attemptsLeft: MAX_ATTEMPTS - attempts });
    }

    const updated = await store.update('bookings', booking._id, {
      status: 'CheckedOut', checkedOutAt: new Date().toISOString(),
    });
    res.json({ id: updated._id, status: updated.status });
  }));

  return router;
}

module.exports = { handoverRouter, MAX_ATTEMPTS };
