'use strict';

// F4 Booking & Conflict Engine - QR-01, QO-01 (owner: Abdullah Ismail)
const { setup, request } = require('./helpers/setup');

describe('F4 Booking & Conflict Engine', () => {
  let ctx;
  let owner;
  let borrower;
  let tool;
  beforeEach(async () => {
    ctx = setup();
    owner = await ctx.resident({ houseNumber: 'Villa 12' });
    borrower = await ctx.resident();
    tool = await ctx.tool(owner);
  });

  test('TC-01: 0 days is rejected (400)', async () => {
    const res = await ctx.booking(borrower, tool._id, '2027-01-10', '2027-01-10');
    expect(res.status).toBe(400);
  });

  test('TC-02: 1 day is accepted (201)', async () => {
    const res = await ctx.booking(borrower, tool._id, '2027-01-10', '2027-01-11');
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Pending');
  });

  test('TC-03: 7 days is accepted (201)', async () => {
    const res = await ctx.booking(borrower, tool._id, '2027-01-10', '2027-01-17');
    expect(res.status).toBe(201);
    expect(res.body.days).toBe(7);
  });

  test('TC-04: 8 days is rejected (400)', async () => {
    const res = await ctx.booking(borrower, tool._id, '2027-01-10', '2027-01-18');
    expect(res.status).toBe(400);
  });

  test('TC-05: overlapping dates are rejected (409)', async () => {
    const other = await ctx.resident();
    await ctx.booking(borrower, tool._id, '2027-01-10', '2027-01-13');
    const clash = await ctx.booking(other, tool._id, '2027-01-12', '2027-01-14');
    const backToBack = await ctx.booking(other, tool._id, '2027-01-13', '2027-01-15');
    expect(clash.status).toBe(409);
    expect(backToBack.status).toBe(201);
  });

  test('QR-01: two simultaneous requests for the same dates produce one booking', async () => {
    const other = await ctx.resident();
    const results = await Promise.all([
      ctx.booking(borrower, tool._id, '2027-02-01', '2027-02-03'),
      ctx.booking(other, tool._id, '2027-02-01', '2027-02-03'),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  test('a rejected booking frees the dates', async () => {
    const first = await ctx.booking(borrower, tool._id);
    await request(ctx.app).post(`/api/bookings/${first.body._id}/reject`).set(owner.auth);
    const again = await ctx.booking(await ctx.resident(), tool._id);
    expect(again.status).toBe(201);
  });

  test('rejects bad dates, own tool and unknown tool', async () => {
    const badDate = await ctx.booking(borrower, tool._id, '10/01/2027', '2027-01-12');
    const own = await ctx.booking(owner, tool._id);
    const unknown = await ctx.booking(borrower, 'none');
    expect(badDate.status).toBe(400);
    expect(own.status).toBe(400);
    expect(unknown.status).toBe(404);
  });

  test('approval gives the borrower the PIN and the house number; the owner never sees the PIN', async () => {
    const created = await ctx.booking(borrower, tool._id);
    expect(created.body).not.toHaveProperty('pickupHouseNumber');
    const approved = await request(ctx.app).post(`/api/bookings/${created.body._id}/approve`).set(owner.auth);
    const borrowerView = await request(ctx.app).get(`/api/bookings/${created.body._id}`).set(borrower.auth);
    expect(approved.body.status).toBe('Approved');
    expect(approved.body).not.toHaveProperty('pin');
    expect(borrowerView.body.pin).toMatch(/^\d{4}$/);
    expect(borrowerView.body.pickupHouseNumber).toBe('Villa 12');
  });

  test('only the owner decides, only once; strangers cannot read the booking', async () => {
    const created = await ctx.booking(borrower, tool._id);
    const id = created.body._id;
    const byBorrower = await request(ctx.app).post(`/api/bookings/${id}/approve`).set(borrower.auth);
    await request(ctx.app).post(`/api/bookings/${id}/approve`).set(owner.auth);
    const twice = await request(ctx.app).post(`/api/bookings/${id}/reject`).set(owner.auth);
    const stranger = await request(ctx.app).get(`/api/bookings/${id}`).set((await ctx.resident()).auth);
    const missing = await request(ctx.app).get('/api/bookings/none').set(owner.auth);
    expect(byBorrower.status).toBe(403);
    expect(twice.status).toBe(409);
    expect(stranger.status).toBe(403);
    expect(missing.status).toBe(404);
  });
});
