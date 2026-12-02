const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('./index');
const pool = require('./db');

let server;
let baseUrl;
let createdUserEmail;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (createdUserEmail) {
    await pool.query('DELETE FROM users WHERE email = $1', [createdUserEmail]);
  }
  await pool.end();
  await new Promise((resolve) => server.close(resolve));
});

test('full API flow: auth, events CRUD, capacity, join/leave, joined list, and .ics', async () => {
  createdUserEmail = `suite_${Date.now()}@example.com`;

  // Password validation
  const weakRes = await fetch(`${baseUrl}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test', email: createdUserEmail, password: '123' }),
  });
  assert.equal(weakRes.status, 400);

  // Signup
  const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Suite User', email: createdUserEmail, password: 'password123' }),
  });
  assert.equal(signupRes.status, 201);
  const { token } = await signupRes.json();
  assert.ok(token);

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  // Create event with category and max_attendees = 1
  const createRes = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      title: 'Capacity Test Event',
      description: 'Testing all features',
      date: '2026-12-25',
      time: '15:00',
      location: 'Hall A',
      category: 'Tech',
      max_attendees: 1,
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.category, 'Tech');
  assert.equal(created.max_attendees, 1);

  // Join event
  const joinRes = await fetch(`${baseUrl}/api/events/${created.id}/join`, {
    method: 'POST',
    headers: authHeaders,
  });
  assert.equal(joinRes.status, 200);

  // List events with auth -> is_joined = true
  const listRes = await fetch(`${baseUrl}/api/events?category=Tech`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(listRes.status, 200);
  const listData = await listRes.json();
  const found = listData.events.find((e) => e.id === created.id);
  assert.ok(found);
  assert.equal(found.is_joined, true);

  // Joined events endpoint
  const joinedRes = await fetch(`${baseUrl}/api/events/joined`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(joinedRes.status, 200);
  const joinedList = await joinedRes.json();
  assert.ok(joinedList.some((e) => e.id === created.id));

  // .ics export
  const icsRes = await fetch(`${baseUrl}/api/events/${created.id}/ics`);
  assert.equal(icsRes.status, 200);
  const icsText = await icsRes.text();
  assert.ok(icsText.includes('BEGIN:VCALENDAR'));
  assert.ok(icsText.includes('SUMMARY:Capacity Test Event'));

  // Leave & Delete
  const leaveRes = await fetch(`${baseUrl}/api/events/${created.id}/leave`, {
    method: 'POST',
    headers: authHeaders,
  });
  assert.equal(leaveRes.status, 200);

  const delRes = await fetch(`${baseUrl}/api/events/${created.id}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delRes.status, 200);
});
