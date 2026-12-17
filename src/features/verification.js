'use strict';

// F1 Resident Verification (owner: Malik Sari)
const express = require('express');
const { randomBytes } = require('node:crypto');
const { badRequest, conflict, notFound, asyncHandler } = require('../utils/errors');
const { requireAdmin } = require('../middleware/auth');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegistration(body) {
  const errors = [];
  if (typeof body.name !== 'string' || body.name.trim().length < 2) errors.push('name');
  if (typeof body.email !== 'string' || !EMAIL.test(body.email)) errors.push('email');
  if (typeof body.houseNumber !== 'string' || body.houseNumber.trim() === '') errors.push('houseNumber');
  return errors;
}

function verificationRouter(store, auth) {
  const router = express.Router();

  router.post('/register', asyncHandler(async (req, res) => {
    const errors = validateRegistration(req.body);
    if (errors.length > 0) throw badRequest('Invalid registration', { fields: errors });
    const email = req.body.email.toLowerCase();
    if (await store.findOne('users', { email })) throw conflict('Email already registered');
    const user = await store.insert('users', {
      name: req.body.name.trim(),
      email,
      houseNumber: req.body.houseNumber.trim(),
      role: 'resident',
      status: 'Pending',
      token: randomBytes(24).toString('hex'),
    });
    res.status(201).json({ id: user._id, status: user.status, token: user.token });
  }));

  router.post('/:id/verify', auth, requireAdmin, asyncHandler(async (req, res) => {
    const user = await store.findOne('users', { _id: req.params.id });
    if (!user) throw notFound('User not found');
    const updated = await store.update('users', user._id, { status: 'Verified' });
    res.json({ id: updated._id, status: updated.status });
  }));

  return router;
}

module.exports = { verificationRouter, validateRegistration };
