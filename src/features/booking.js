'use strict';

// F4 Booking & Conflict Engine (owner: Abdullah Ismail)
const express = require('express');
const { randomInt } = require('node:crypto');
const { badRequest, forbidden, notFound, conflict, asyncHandler } = require('../utils/errors');
const { parseDate, daysBetween, overlaps } = require('../utils/dates');

const MIN_DAYS = 1;
const MAX_DAYS = 7;
const BLOCKING = ['Pending', 'Approved', 'CheckedOut'];
const ADDRESS_VISIBLE = ['Approved', 'CheckedOut'];

/** QO-01 boundaries: a booking lasts 1 to 7 days (BVA: 0, 1, 7, 8). */
function validatePeriod(startDate, endDate) {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  if (!start || !end) throw badRequest('Dates must be YYYY-MM-DD');
  const days = daysBetween(start, end);
  if (days < MIN_DAYS) throw badRequest(`Booking must be at least ${MIN_DAYS} day`);
  if (days > MAX_DAYS) throw badRequest(`Booking cannot exceed ${MAX_DAYS} days`);
  return { start, end, days };
}

/** QR-01: rejects a request that overlaps any blocking booking of the same tool. */
async function assertNoOverlap(store, toolId, start, end) {
  const existing = await store.findMany('bookings', { toolId });
  const clash = existing.some((b) => BLOCKING.includes(b.status)
    && overlaps(start, end, parseDate(b.startDate), parseDate(b.endDate)));
  if (clash) throw conflict('Tool is already booked for these dates');
}

async function loadBooking(store, id) {
  const booking = await store.findOne('bookings', { _id: id });
  if (!booking) throw notFound('Booking not found');
  return booking;
}

/** What each party may see: the PIN only for the borrower, the address only after approval. */
async function bookingView(store, booking, user) {
  const view = { ...booking };
  delete view.pin;
  if (user._id === booking.borrowerId && booking.status === 'Approved') view.pin = booking.pin;
  if (user._id === booking.borrowerId && ADDRESS_VISIBLE.includes(booking.status)) {
    const owner = await store.findOne('users', { _id: booking.ownerId });
    view.pickupHouseNumber = owner.houseNumber;
  }
  return view;
}

function bookingRouter(store) {
  const router = express.Router();
  // Serialises booking creation inside this process so two concurrent requests cannot both pass the overlap check.
  let queue = Promise.resolve();
  const serial = (task) => {
    const run = queue.then(task, task);
    queue = run.catch(() => undefined);
    return run;
  };

  router.post('/', asyncHandler(async (req, res) => {
    const { toolId, startDate, endDate } = req.body;
    const { start, end, days } = validatePeriod(startDate, endDate);
    const tool = await store.findOne('tools', { _id: toolId });
    if (!tool) throw notFound('Tool not found');
    if (tool.ownerId === req.user._id) throw badRequest('You cannot book your own tool');
    const booking = await serial(async () => {
      await assertNoOverlap(store, tool._id, start, end);
      return store.insert('bookings', {
        toolId: tool._id, ownerId: tool.ownerId, borrowerId: req.user._id,
        startDate, endDate, days, status: 'Pending', pinAttempts: 0,
      });
    });
    res.status(201).json(await bookingView(store, booking, req.user));
  }));

  router.get('/:id', asyncHandler(async (req, res) => {
    const booking = await loadBooking(store, req.params.id);
    if (![booking.ownerId, booking.borrowerId].includes(req.user._id)) throw forbidden('Not your booking');
    res.json(await bookingView(store, booking, req.user));
  }));

  router.post('/:id/:decision(approve|reject)', asyncHandler(async (req, res) => {
    const booking = await loadBooking(store, req.params.id);
    if (booking.ownerId !== req.user._id) throw forbidden('Only the owner can decide');
    if (booking.status !== 'Pending') throw conflict(`Booking is ${booking.status}`);
    const changes = req.params.decision === 'approve'
      ? { status: 'Approved', pin: String(randomInt(0, 10000)).padStart(4, '0') }
      : { status: 'Rejected' };
    const updated = await store.update('bookings', booking._id, changes);
    res.json(await bookingView(store, updated, req.user));
  }));

  return router;
}

module.exports = { bookingRouter, validatePeriod, MIN_DAYS, MAX_DAYS };
