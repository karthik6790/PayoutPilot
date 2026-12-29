const path = require('path');
const express = require('express');
const config = require('./src/config');
const ledger = require('./src/ledger');
const runs = require('./src/runs');
const payoutService = require('./src/payoutService');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const PERIOD = /^\d{4}-\d{2}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function requirePeriod(value, res) {
  if (typeof value !== 'string' || !PERIOD.test(value)) {
    res.status(400).json({ error: 'period must be YYYY-MM' });
    return null;
  }
  return value;
}

app.get('/api/periods', (req, res) => res.json({ periods: ledger.periods() }));

app.get('/api/summary', (req, res) => {
  const period = requirePeriod(req.query.period, res);
  if (period) res.json({ period, currency: 'USD', ...ledger.summary(period) });
});

app.get('/api/payouts', (req, res) => {
  const period = requirePeriod(req.query.period, res);
  if (period) res.json({ period, currency: 'USD', payouts: ledger.payouts(period) });
});

app.get('/api/orders', (req, res) => {
  const { from, to } = req.query;
  if ((from && !DATE.test(from)) || (to && !DATE.test(to))) return res.status(400).json({ error: 'Dates must be YYYY-MM-DD' });
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize, 10) || 10));
  res.json(ledger.listOrders({ from, to, page, pageSize }));
});

app.get('/api/payouts/runs', async (req, res, next) => {
  try { res.json({ runs: await runs.readRuns() }); } catch (err) { next(err); }
});

app.post('/api/payouts/run', async (req, res, next) => {
  try {
    const period = requirePeriod(req.body?.period, res);
    if (!period) return;
    const result = await payoutService.runOnce(period);
    res.status(result.replayed ? 200 : 201).json(result);
  } catch (err) { next(err); }
});

app.use((err, req, res, next) => {
  console.error('[error]', err);
  res.status(500).json({ error: 'Internal error' });
});

app.listen(config.port, () => console.log(`PayoutPilot listening on http://localhost:${config.port}`));
