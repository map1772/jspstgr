const request = require('supertest');
const { createApp } = require('../src/app');

function makePool(overrides = {}) {
  return { query: jest.fn(), ...overrides };
}

describe('tasks API', () => {
  test('lists tasks', async () => {
    const pool = makePool({ query: jest.fn().mockResolvedValue({ rows: [{ id: 1, title: 'Read', completed: false }] }) });
    const response = await request(createApp({ pool })).get('/api/tasks');
    expect(response.status).toBe(200);
    expect(response.body[0].title).toBe('Read');
  });

  test('creates a task with parameterized values', async () => {
    const task = { id: 1, title: 'Ship', description: 'Today', completed: false };
    const pool = makePool({ query: jest.fn().mockResolvedValue({ rows: [task] }) });
    const response = await request(createApp({ pool })).post('/api/tasks').send({ title: ' Ship ', description: 'Today' });
    expect(response.status).toBe(201);
    expect(pool.query).toHaveBeenCalledWith(expect.stringContaining('VALUES ($1, $2)'), ['Ship', 'Today']);
  });

  test.each([{ title: '' }, { title: '   ' }, { title: 'x'.repeat(256) }, {}])('rejects invalid title %#', async (body) => {
    const pool = makePool();
    const response = await request(createApp({ pool })).post('/api/tasks').send(body);
    expect(response.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('marks a task complete', async () => {
    const pool = makePool({ query: jest.fn().mockResolvedValue({ rows: [{ id: 4, completed: true }] }) });
    const response = await request(createApp({ pool })).patch('/api/tasks/4/complete');
    expect(response.status).toBe(200);
    expect(pool.query).toHaveBeenCalledWith(expect.stringContaining('WHERE id = $1'), [4]);
  });

  test('deletes a task with 204', async () => {
    const pool = makePool({ query: jest.fn().mockResolvedValue({ rows: [{ id: 4 }] }) });
    const response = await request(createApp({ pool })).delete('/api/tasks/4');
    expect(response.status).toBe(204);
  });

  test.each(['/api/tasks/nope/complete', '/api/tasks/0/complete', '/api/tasks/1.5'])('rejects invalid id: %s', async (url) => {
    const pool = makePool();
    const response = await request(createApp({ pool }))[url.endsWith('complete') ? 'patch' : 'delete'](url);
    expect(response.status).toBe(400);
  });

  test('returns 404 when mutation finds no task', async () => {
    const pool = makePool({ query: jest.fn().mockResolvedValue({ rows: [] }) });
    expect((await request(createApp({ pool })).patch('/api/tasks/9/complete')).status).toBe(404);
    expect((await request(createApp({ pool })).delete('/api/tasks/9')).status).toBe(404);
  });

  test('hides database errors behind 500 responses', async () => {
    const pool = makePool({ query: jest.fn().mockRejectedValue(new Error('secret connection string')) });
    const response = await request(createApp({ pool })).get('/api/tasks');
    expect(response.status).toBe(500);
    expect(response.body.error).not.toContain('secret');
  });
});
