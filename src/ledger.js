const data = require('./data');
const config = require('./config');

// Parse decimal input directly into integer cents (the seed data uses 2 decimals).
function toCents(amount) {
  const value = String(amount).trim();
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value);
  if (!match) throw new Error(`Invalid money amount: ${value}`);
  const cents = Number(match[2]) * 100 + Number((match[3] || '').padEnd(2, '0'));
  return match[1] ? -cents : cents;
}

function roundHalfAwayFromZero(value) {
  return Math.sign(value) * Math.floor(Math.abs(value) + 0.5 + Number.EPSILON * Math.max(1, Math.abs(value)));
}

function toUsdCents(amount, currency) {
  const rate = data.rates[currency];
  if (rate == null) throw new Error(`No FX rate for ${currency}`);
  return roundHalfAwayFromZero(toCents(amount) * rate);
}

function periodOf(timestamp) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: config.settlementTimeZone,
    year: 'numeric', month: '2-digit',
  }).formatToParts(new Date(timestamp));
  const year = parts.find((p) => p.type === 'year').value;
  const month = parts.find((p) => p.type === 'month').value;
  return `${year}-${month}`;
}

function orderFeeCents(usdCents) {
  return roundHalfAwayFromZero(usdCents * config.feeRate) + toCents(String(config.feeFixed));
}

const money = (cents) => `${cents < 0 ? '-' : ''}${Math.floor(Math.abs(cents) / 100)}.${String(Math.abs(cents) % 100).padStart(2, '0')}`;

function ordersById() {
  return new Map(data.orders.map((o) => [o.id, o]));
}

function periodTotals(period) {
  const index = ordersById();
  const sellers = new Map();
  const bucket = (sellerId) => {
    if (!sellers.has(sellerId)) sellers.set(sellerId, { gross: 0, fees: 0, refunds: 0 });
    return sellers.get(sellerId);
  };

  for (const order of data.orders) {
    if (periodOf(order.createdAt) !== period) continue;
    const usdCents = toUsdCents(order.amount, order.currency);
    const row = bucket(order.sellerId);
    row.gross += usdCents;
    row.fees += orderFeeCents(usdCents);
  }

  const seenRefunds = new Set();
  for (const refund of data.refunds) {
    if (seenRefunds.has(refund.refundId)) continue;
    seenRefunds.add(refund.refundId);
    if (periodOf(refund.createdAt) !== period) continue;
    const order = index.get(refund.orderId);
    if (!order) continue;
    bucket(order.sellerId).refunds += toUsdCents(refund.amount, order.currency);
  }

  for (const row of sellers.values()) row.net = row.gross - row.fees - row.refunds;
  return sellers;
}

function summary(period) {
  const totals = { gross: 0, fees: 0, refunds: 0, net: 0 };
  for (const row of periodTotals(period).values()) {
    for (const key of Object.keys(totals)) totals[key] += row[key];
  }
  return Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, money(v)]));
}

function periods() {
  return [...new Set([
    ...data.orders.map((o) => periodOf(o.createdAt)),
    ...data.refunds.map((r) => periodOf(r.createdAt)),
  ])].sort();
}

function payouts(period) {
  const targetPeriods = periods().filter((p) => p <= period);
  const balances = new Map();
  let currentRows = new Map();
  for (const p of targetPeriods) {
    const totals = periodTotals(p);
    const sellerIds = new Set([...balances.keys(), ...totals.keys()]);
    const nextBalances = new Map();
    for (const sellerId of sellerIds) {
      const net = totals.get(sellerId)?.net || 0;
      const available = net + (balances.get(sellerId) || 0);
      nextBalances.set(sellerId, Math.min(0, available));
      if (p === period) {
        const seller = data.sellers.find((s) => s.id === sellerId);
        currentRows.set(sellerId, {
          sellerId,
          seller: seller ? seller.name : sellerId,
          net: money(net),
          payout: money(Math.max(0, available)),
        });
      }
    }
    balances.clear();
    for (const [id, balance] of nextBalances) balances.set(id, balance);
  }
  return [...currentRows.values()].sort((a, b) => a.sellerId.localeCompare(b.sellerId));
}

function listOrders({ from, to, page = 1, pageSize = 10 }) {
  let rows = data.orders.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  // The filter boundaries are UTC calendar dates and both days are inclusive.
  if (from) rows = rows.filter((o) => o.createdAt.slice(0, 10) >= from);
  if (to) rows = rows.filter((o) => o.createdAt.slice(0, 10) <= to);
  const start = (page - 1) * pageSize;
  return {
    total: rows.length,
    page,
    pageSize,
    orders: rows.slice(start, start + pageSize).map((o) => ({ ...o, usd: money(toUsdCents(o.amount, o.currency)) })),
  };
}

module.exports = { summary, payouts, periods, listOrders, periodOf, toUsdCents, orderFeeCents, money };
