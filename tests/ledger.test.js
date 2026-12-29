const test = require('node:test');
const assert = require('node:assert/strict');
const ledger = require('../src/ledger');

test('FX conversion multiplies by the USD-per-unit rate', () => {
  assert.equal(ledger.money(ledger.toUsdCents('10.00', 'EUR')), '10.90');
});

test('money conversion uses integer cents and rounds half away from zero', () => {
  assert.equal(ledger.toUsdCents('0.50', 'EUR'), 55);
  assert.equal(ledger.toUsdCents('-0.50', 'EUR'), -55);
});

test('settlement periods use America/New_York time', () => {
  assert.equal(ledger.periodOf('2026-12-01T03:15:00Z'), '2026-11');
});

test('processing fee uses 2.9 percent, not 290 percent', () => {
  assert.equal(ledger.money(ledger.orderFeeCents(10000)), '3.20');
});

test('processing fee is rounded for each order before summing', () => {
  assert.equal(ledger.money(ledger.orderFeeCents(1999)), '0.88');
});

test('refunds are subtracted from seller net', () => {
  const summary = ledger.summary('2026-12');
  const expectedNetCents = Math.round(Number(summary.gross) * 100)
    - Math.round(Number(summary.fees) * 100)
    - Math.round(Number(summary.refunds) * 100);
  assert.equal(summary.net, ledger.money(expectedNetCents));
});

test('duplicate refund IDs count only once', () => {
  assert.equal(ledger.summary('2026-12').refunds, '97.61');
});

test('negative seller balances carry into the following month', () => {
  const nov = ledger.payouts('2026-11').find((p) => p.sellerId === 's4');
  const dec = ledger.payouts('2026-12').find((p) => p.sellerId === 's4');
  assert.equal(nov.payout, '0.00');
  assert.ok(Number(dec.payout) < Number(dec.net));
});

test('order pagination starts at page one', () => {
  const first = ledger.listOrders({ page: 1, pageSize: 10 });
  const second = ledger.listOrders({ page: 2, pageSize: 10 });
  assert.equal(first.orders.length, 10);
  assert.notEqual(first.orders[0].id, second.orders[0].id);
});

test('to-date filter includes the complete UTC boundary day', () => {
  const result = ledger.listOrders({ from: '2026-12-01', to: '2026-12-01', page: 1, pageSize: 50 });
  assert.ok(result.orders.length > 0);
  assert.ok(result.orders.every((o) => o.createdAt.startsWith('2026-12-01')));
});
