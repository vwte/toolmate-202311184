'use strict';

const request = require('supertest');
const { createApp } = require('../../src/app');
const { createStore } = require('../../src/db/store');
const { createMemoryDb } = require('./memoryDb');

/** Fresh app + store per test, with helpers to create residents, tools and bookings. */
function setup() {
  const store = createStore(createMemoryDb());
  const app = createApp(store);
  let counter = 0;

  async function resident({ verified = true, role = 'resident', houseNumber } = {}) {
    counter += 1;
    const res = await request(app).post('/api/users/register').send({
      name: `Resident ${counter}`, email: `r${counter}@toolmate.test`, houseNumber: houseNumber || `B-${counter}`,
    });
    const user = await store.findOne('users', { _id: res.body.id });
    const changes = { role };
    if (verified) changes.status = 'Verified';
    await store.update('users', user._id, changes);
    return { id: user._id, token: res.body.token, auth: { Authorization: `Bearer ${res.body.token}` } };
  }

  async function tool(owner, overrides = {}) {
    const res = await request(app).post('/api/tools').set(owner.auth)
      .send({ name: 'Cordless drill', category: 'Power tools', deposit: 20, description: '18V drill', ...overrides });
    return res.body;
  }

  async function booking(borrower, toolId, startDate = '2027-01-10', endDate = '2027-01-12') {
    return request(app).post('/api/bookings').set(borrower.auth).send({ toolId, startDate, endDate });
  }

  /** Owner + borrower + approved booking: the starting point for handover and return tests. */
  async function approvedBooking() {
    const owner = await resident({ houseNumber: 'Villa 12' });
    const borrower = await resident();
    const t = await tool(owner);
    const created = await booking(borrower, t._id);
    await request(app).post(`/api/bookings/${created.body._id}/approve`).set(owner.auth);
    const pin = (await store.findOne('bookings', { _id: created.body._id })).pin;
    return { owner, borrower, tool: t, bookingId: created.body._id, pin };
  }

  return { app, store, resident, tool, booking, approvedBooking };
}

module.exports = { setup, request };
