'use strict';

// F2 Tool Listing (owner: Wesam Al Naimat)
const express = require('express');
const { badRequest, forbidden, notFound, conflict, asyncHandler } = require('../utils/errors');

const CATEGORIES = ['Power tools', 'Hand tools', 'Garden', 'Ladders', 'Cleaning', 'Other'];
const ACTIVE = ['Pending', 'Approved', 'CheckedOut'];

/** QO-06: a listing needs a name, a known category and a non-negative deposit. */
function validateListing(body) {
  const errors = [];
  if (typeof body.name !== 'string' || body.name.trim().length < 2) errors.push('name');
  if (!CATEGORIES.includes(body.category)) errors.push('category');
  if (typeof body.deposit !== 'number' || !Number.isFinite(body.deposit) || body.deposit < 0) errors.push('deposit');
  return errors;
}

async function loadOwnTool(store, id, user) {
  const tool = await store.findOne('tools', { _id: id });
  if (!tool) throw notFound('Tool not found');
  if (tool.ownerId !== user._id) throw forbidden('Only the owner can change this listing');
  return tool;
}

function listingRouter(store) {
  const router = express.Router();

  router.post('/', asyncHandler(async (req, res) => {
    const errors = validateListing(req.body);
    if (errors.length > 0) throw badRequest('Invalid listing', { fields: errors });
    const tool = await store.insert('tools', {
      ownerId: req.user._id,
      ownerName: req.user.name,
      name: req.body.name.trim(),
      category: req.body.category,
      deposit: req.body.deposit,
      description: typeof req.body.description === 'string' ? req.body.description : '',
    });
    res.status(201).json(tool);
  }));

  router.put('/:id', asyncHandler(async (req, res) => {
    const tool = await loadOwnTool(store, req.params.id, req.user);
    const merged = { ...tool, ...req.body };
    const errors = validateListing(merged);
    if (errors.length > 0) throw badRequest('Invalid listing', { fields: errors });
    const updated = await store.update('tools', tool._id, {
      name: merged.name, category: merged.category, deposit: merged.deposit, description: merged.description,
    });
    res.json(updated);
  }));

  router.delete('/:id', asyncHandler(async (req, res) => {
    const tool = await loadOwnTool(store, req.params.id, req.user);
    const bookings = await store.findMany('bookings', { toolId: tool._id });
    if (bookings.some((b) => ACTIVE.includes(b.status))) throw conflict('Tool has an active booking');
    await store.remove('tools', tool._id);
    res.status(204).end();
  }));

  return router;
}

module.exports = { listingRouter, validateListing, CATEGORIES };
