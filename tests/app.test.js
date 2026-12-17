'use strict';

const { setup, request } = require('./helpers/setup');
const { createApp } = require('../src/app');

describe('Application shell', () => {
  test('health check answers ok', async () => {
    const res = await request(setup().app).get('/health');
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('unknown routes return 404 and malformed JSON returns 400', async () => {
    const { app } = setup();
    const missing = await request(app).get('/nope');
    const malformed = await request(app).post('/api/users/register').set('Content-Type', 'application/json').send('{bad');
    expect(missing.status).toBe(404);
    expect(malformed.status).toBe(400);
  });

  test('unexpected errors return 500 without internals', async () => {
    const broken = { findOne: async () => { throw new Error('db down'); } };
    const res = await request(createApp(broken)).post('/api/tools').set('Authorization', 'Bearer x');
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('db down');
  });

  test('does not advertise the framework', async () => {
    const res = await request(setup().app).get('/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
