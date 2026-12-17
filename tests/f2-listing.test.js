'use strict';

// F2 Tool Listing - QO-06 (owner: Wesam Al Naimat)
const { setup, request } = require('./helpers/setup');

describe('F2 Tool Listing', () => {
  let ctx;
  let owner;
  beforeEach(async () => {
    ctx = setup();
    owner = await ctx.resident();
  });

  test('creates a listing (201)', async () => {
    const tool = await ctx.tool(owner, { name: 'Hedge trimmer', category: 'Garden' });
    expect(tool.ownerId).toBe(owner.id);
    expect(tool.category).toBe('Garden');
  });

  test('TC-10: a listing without required fields is rejected (400)', async () => {
    const res = await request(ctx.app).post('/api/tools').set(owner.auth).send({ name: 'X', deposit: -5 });
    expect(res.status).toBe(400);
    expect(res.body.fields).toEqual(['name', 'category', 'deposit']);
  });

  test('only the owner can edit; edits are validated', async () => {
    const other = await ctx.resident();
    const tool = await ctx.tool(owner);
    const ok = await request(ctx.app).put(`/api/tools/${tool._id}`).set(owner.auth).send({ deposit: 35 });
    const bad = await request(ctx.app).put(`/api/tools/${tool._id}`).set(owner.auth).send({ category: 'Boats' });
    const denied = await request(ctx.app).put(`/api/tools/${tool._id}`).set(other.auth).send({ deposit: 1 });
    const missing = await request(ctx.app).put('/api/tools/none').set(owner.auth).send({ deposit: 1 });
    expect(ok.body.deposit).toBe(35);
    expect(bad.status).toBe(400);
    expect(denied.status).toBe(403);
    expect(missing.status).toBe(404);
  });

  test('deletes a listing unless it has an active booking', async () => {
    const borrower = await ctx.resident();
    const free = await ctx.tool(owner);
    const busy = await ctx.tool(owner);
    await ctx.booking(borrower, busy._id);
    const removed = await request(ctx.app).delete(`/api/tools/${free._id}`).set(owner.auth);
    const blocked = await request(ctx.app).delete(`/api/tools/${busy._id}`).set(owner.auth);
    expect(removed.status).toBe(204);
    expect(blocked.status).toBe(409);
  });
});
