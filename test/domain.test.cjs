const { test } = require('node:test');
const assert = require('node:assert/strict');
const serve = require('./http.cjs');

test('private ledger endpoint denies unauthenticated calls', async t => {
  process.env.INTERNAL_SERVICE_TOKEN = 'internal-test-secret';
  const request = await serve(t, require('../server'));
  assert.equal((await request('/internal/payments', { method: 'POST' })).status, 401);
});

test('payment details are scoped to stable user identity or legacy username', async t => {
  const Payment = require('../src/models/Payment');
  let query;
  t.mock.method(Payment, 'findOne', async filter => { query = filter; return null; });
  const req = { params: { id: '507f1f77bcf86cd799439011' }, user: { userId: 'stable-user', username: 'owner' } };
  let status;
  await require('../src/controllers/paymentController').getPaymentById(req, { status(c) { status = c; return this; }, json() {} });
  assert.deepEqual(query, { _id: req.params.id, $or: [{ userId: 'stable-user' }, { userId: 'owner' }] });
  assert.equal(status, 404);
});
