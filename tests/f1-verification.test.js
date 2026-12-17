'use strict';

// F1 Resident Verification - QR-03 (owner: Malik Sari)
const { setup, request } = require('./helpers/setup');

describe('F1 Resident Verification', () => {
  let ctx;
  beforeEach(() => { ctx = setup(); });

  test('registers a resident as Pending and returns a token', async () => {
    const res = await request(ctx.app).post('/api/users/register')
      .send({ name: 'Lina', email: 'Lina@toolmate.test', houseNumber: 'Villa 3' });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Pending');
    expect(res.body.token).toHaveLength(48);
  });

  test('rejects invalid registration fields with 400', async () => {
    const res = await request(ctx.app).post('/api/users/register').send({ name: 'L', email: 'bad' });
    expect(res.status).toBe(400);
    expect(res.body.fields).toEqual(['name', 'email', 'houseNumber']);
  });

  test('rejects a duplicate email with 409', async () => {
    const body = { name: 'Lina', email: 'lina@toolmate.test', houseNumber: 'Villa 3' };
    await request(ctx.app).post('/api/users/register').send(body);
    const res = await request(ctx.app).post('/api/users/register').send({ ...body, email: 'LINA@toolmate.test' });
    expect(res.status).toBe(409);
  });

  test('TC-08: an unverified resident cannot list or book tools (403)', async () => {
    const owner = await ctx.resident();
    const tool = await ctx.tool(owner);
    const pending = await ctx.resident({ verified: false });
    const list = await request(ctx.app).post('/api/tools').set(pending.auth)
      .send({ name: 'Ladder', category: 'Ladders', deposit: 10 });
    const book = await ctx.booking(pending, tool._id);
    expect(list.status).toBe(403);
    expect(book.status).toBe(403);
  });

  test('requires a valid bearer token (401)', async () => {
    const none = await request(ctx.app).post('/api/tools').send({});
    const wrong = await request(ctx.app).post('/api/tools').set('Authorization', 'Bearer nope').send({});
    expect(none.status).toBe(401);
    expect(wrong.status).toBe(401);
  });

  test('admin verifies a resident; a resident cannot', async () => {
    const admin = await ctx.resident({ role: 'admin' });
    const resident = await ctx.resident();
    const pending = await ctx.resident({ verified: false });
    const denied = await request(ctx.app).post(`/api/users/${pending.id}/verify`).set(resident.auth);
    const ok = await request(ctx.app).post(`/api/users/${pending.id}/verify`).set(admin.auth);
    const missing = await request(ctx.app).post('/api/users/unknown/verify').set(admin.auth);
    expect(denied.status).toBe(403);
    expect(ok.body.status).toBe('Verified');
    expect(missing.status).toBe(404);
  });
});
