const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

 test('simultaneous payout requests submit a period only once', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'payoutpilot-'));
  process.env.RUNS_FILE = path.join(dir, 'runs.json');
  const runs = require('../src/runs');
  const service = require('../src/payoutService');
  try {
    const [a, b] = await Promise.all([service.runOnce('2026-12'), service.runOnce('2026-12')]);
    assert.equal(a.run.batchId, b.run.batchId);
    assert.equal([a, b].filter((r) => r.replayed === false).length, 1);
    assert.equal([a, b].filter((r) => r.replayed === true).length, 1);
    assert.equal((await runs.readRuns()).length, 1);
    const replay = await service.runOnce('2026-12');
    assert.equal(replay.replayed, true);
    assert.equal(replay.run.batchId, a.run.batchId);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
