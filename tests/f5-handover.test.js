'use strict';

// F5 PIN Handover - QR-05, QO-03 (owner: Malik Sari)
const { setup, request } = require('./helpers/setup');

describe('F5 PIN Handover', () => {
  let ctx;
  beforeEach(() => { ctx = setup(); });

  const wrongPin = (pin) => (pin === '0000' ? '1111' : '0000');

  test('the correct PIN checks the tool out', async () => {
    const b = await ctx.approvedBooking();
    const res = await request(ctx.app).post(`/api/bookings/${b.bookingId}/handover`).set(b.owner.auth).send({ pin: b.pin });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CheckedOut');
  });

  test('TC-07: the handover locks (423) on the 3rd wrong PIN, even for the right PIN afterwards', async () => {
    const b = await ctx.approvedBooking();
    const url = `/api/bookings/${b.bookingId}/handover`;
    const statuses = [];
    for (let i = 0; i < 3; i += 1) {
      statuses.push((await request(ctx.app).post(url).set(b.owner.auth).send({ pin: wrongPin(b.pin) })).status);
    }
    const after = await request(ctx.app).post(url).set(b.owner.auth).send({ pin: b.pin });
    expect(statuses).toEqual([400, 400, 423]);
    expect(after.status).toBe(423);
  });

  test('reports attempts left after a wrong PIN', async () => {
    const b = await ctx.approvedBooking();
    const res = await request(ctx.app).post(`/api/bookings/${b.bookingId}/handover`).set(b.owner.auth).send({ pin: wrongPin(b.pin) });
    expect(res.body.attemptsLeft).toBe(2);
  });

  test('rejects malformed PINs, non-owners, unapproved and unknown bookings', async () => {
    const b = await ctx.approvedBooking();
    const url = `/api/bookings/${b.bookingId}/handover`;
    const malformed = await request(ctx.app).post(url).set(b.owner.auth).send({ pin: '12a4' });
    const byBorrower = await request(ctx.app).post(url).set(b.borrower.auth).send({ pin: b.pin });
    await request(ctx.app).post(url).set(b.owner.auth).send({ pin: b.pin });
    const twice = await request(ctx.app).post(url).set(b.owner.auth).send({ pin: b.pin });
    const unknown = await request(ctx.app).post('/api/bookings/none/handover').set(b.owner.auth).send({ pin: '1234' });
    expect(malformed.status).toBe(400);
    expect(byBorrower.status).toBe(403);
    expect(twice.status).toBe(409);
    expect(unknown.status).toBe(404);
  });
});
