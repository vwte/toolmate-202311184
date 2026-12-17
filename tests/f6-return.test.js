'use strict';

// F6 Return Inspection, Dispute & Rating - QO-07 (owner: Wesam Al Naimat)
const { setup, request } = require('./helpers/setup');

describe('F6 Return Inspection, Dispute & Rating', () => {
  let ctx;
  beforeEach(() => { ctx = setup(); });

  async function checkedOut() {
    const b = await ctx.approvedBooking();
    await request(ctx.app).post(`/api/bookings/${b.bookingId}/handover`).set(b.owner.auth).send({ pin: b.pin });
    return { ...b, url: `/api/bookings/${b.bookingId}/return` };
  }

  test('TC-11: a good return completes the booking', async () => {
    const b = await checkedOut();
    const res = await request(ctx.app).post(b.url).set(b.owner.auth).send({ condition: 'Good', rating: 5 });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Completed');
  });

  test('a damaged return opens a dispute and needs a note', async () => {
    const b = await checkedOut();
    const noNote = await request(ctx.app).post(b.url).set(b.owner.auth).send({ condition: 'Damaged', rating: 2 });
    const ok = await request(ctx.app).post(b.url).set(b.owner.auth).send({ condition: 'Damaged', rating: 2, note: 'Cracked chuck' });
    expect(noNote.status).toBe(400);
    expect(noNote.body.fields).toEqual(['note']);
    expect(ok.body.status).toBe('Disputed');
  });

  test('validates condition and rating', async () => {
    const b = await checkedOut();
    const res = await request(ctx.app).post(b.url).set(b.owner.auth).send({ condition: 'Lost', rating: 6 });
    expect(res.body.fields).toEqual(['condition', 'rating']);
  });

  test('only the owner, only once checked out, only for known bookings', async () => {
    const b = await ctx.approvedBooking();
    const url = `/api/bookings/${b.bookingId}/return`;
    const notOut = await request(ctx.app).post(url).set(b.owner.auth).send({ condition: 'Good', rating: 4 });
    const byBorrower = await request(ctx.app).post(url).set(b.borrower.auth).send({ condition: 'Good', rating: 4 });
    const unknown = await request(ctx.app).post('/api/bookings/none/return').set(b.owner.auth).send({});
    expect(notOut.status).toBe(409);
    expect(byBorrower.status).toBe(403);
    expect(unknown.status).toBe(404);
  });
});
