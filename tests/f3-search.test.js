'use strict';

// F3 Catalog Search - QR-02, QO-02, QO-04 (owner: Abdullah Ismail)
const { setup, request } = require('./helpers/setup');

describe('F3 Catalog Search', () => {
  let ctx;
  let owner;
  beforeEach(async () => {
    ctx = setup();
    owner = await ctx.resident({ houseNumber: 'Villa 77' });
  });

  test('TC-06: public search never exposes the owner house number (QR-02)', async () => {
    const tool = await ctx.tool(owner);
    const list = await request(ctx.app).get('/api/tools');
    const one = await request(ctx.app).get(`/api/tools/${tool._id}`);
    expect(list.status).toBe(200);
    expect(JSON.stringify(list.body)).not.toContain('Villa 77');
    expect(list.body.results[0]).not.toHaveProperty('houseNumber');
    expect(Object.keys(one.body).sort()).toEqual(['category', 'deposit', 'description', 'id', 'name', 'ownerName']);
  });

  test('filters by text and category', async () => {
    await ctx.tool(owner, { name: 'Ladder 3m', category: 'Ladders', description: 'aluminium' });
    await ctx.tool(owner, { name: 'Pressure washer', category: 'Cleaning', description: 'electric' });
    const byText = await request(ctx.app).get('/api/tools').query({ q: 'ALUMINIUM' });
    const byCategory = await request(ctx.app).get('/api/tools').query({ category: 'Cleaning' });
    expect(byText.body.results.map((t) => t.name)).toEqual(['Ladder 3m']);
    expect(byCategory.body.count).toBe(1);
  });

  test('returns 404 for an unknown tool', async () => {
    const res = await request(ctx.app).get('/api/tools/unknown');
    expect(res.status).toBe(404);
  });

  test('TC-09: P95 search latency is 500 ms or less with 200 listings (QO-04)', async () => {
    for (let i = 0; i < 200; i += 1) {
      await ctx.store.insert('tools', { ownerId: owner.id, ownerName: 'R', name: `Tool ${i}`, category: 'Other', deposit: 5, description: '' });
    }
    const timings = [];
    for (let i = 0; i < 40; i += 1) {
      const start = process.hrtime.bigint();
      await request(ctx.app).get('/api/tools').query({ q: 'tool' });
      timings.push(Number(process.hrtime.bigint() - start) / 1e6);
    }
    timings.sort((a, b) => a - b);
    const p95 = timings[Math.ceil(timings.length * 0.95) - 1];
    expect(p95).toBeLessThanOrEqual(500);
  });
});
