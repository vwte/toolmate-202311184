'use strict';

// F3 Catalog Search (owner: Abdullah Ismail)
const express = require('express');
const { notFound, asyncHandler } = require('../utils/errors');

/**
 * QR-02 / QO-02: the public catalog view is built from an allow-list of
 * fields, so the owner's houseNumber and email can never leak.
 */
function publicView(tool) {
  return {
    id: tool._id,
    name: tool.name,
    category: tool.category,
    deposit: tool.deposit,
    description: tool.description,
    ownerName: tool.ownerName,
  };
}

function matches(tool, q, category) {
  if (category && tool.category !== category) return false;
  if (!q) return true;
  const text = `${tool.name} ${tool.description}`.toLowerCase();
  return text.includes(q.toLowerCase());
}

function searchRouter(store) {
  const router = express.Router();

  router.get('/', asyncHandler(async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const tools = await store.findMany('tools');
    const results = tools.filter((t) => matches(t, q, category)).map(publicView);
    res.json({ count: results.length, results });
  }));

  router.get('/:id', asyncHandler(async (req, res) => {
    const tool = await store.findOne('tools', { _id: req.params.id });
    if (!tool) throw notFound('Tool not found');
    res.json(publicView(tool));
  }));

  return router;
}

module.exports = { searchRouter, publicView };
