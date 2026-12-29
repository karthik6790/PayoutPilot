const ledger = require('./ledger');
const runs = require('./runs');

const pendingByPeriod = new Map();

async function runOnce(period) {
  const existing = await runs.findRun(period);
  if (existing) return { run: existing, replayed: true };
  if (pendingByPeriod.has(period)) {
    return { run: await pendingByPeriod.get(period), replayed: true };
  }

  const pending = (async () => {
    const payoutRows = ledger.payouts(period);
    const bank = await runs.submitToBank(payoutRows);
    return runs.saveRun({ period, ...bank, payouts: payoutRows, createdAt: new Date().toISOString() });
  })();
  pendingByPeriod.set(period, pending);
  try {
    return { run: await pending, replayed: false };
  } finally {
    if (pendingByPeriod.get(period) === pending) pendingByPeriod.delete(period);
  }
}

module.exports = { runOnce };
