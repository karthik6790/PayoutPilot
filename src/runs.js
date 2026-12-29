const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const RUNS_FILE = process.env.RUNS_FILE || path.join(__dirname, '..', 'data', 'runs.json');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function readRuns() {
  try {
    return JSON.parse(await fs.readFile(RUNS_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function findRun(period) {
  const runs = await readRuns();
  return runs.find((r) => r.period === period) || null;
}

async function submitToBank(payouts) {
  await sleep(120);
  return { batchId: `bk_${crypto.randomBytes(6).toString('hex')}`, transfers: payouts.filter((p) => p.payout !== '0.00').length };
}

async function saveRun(run) {
  const runs = await readRuns();
  runs.push(run);
  await fs.mkdir(path.dirname(RUNS_FILE), { recursive: true });
  const temp = `${RUNS_FILE}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  await fs.writeFile(temp, JSON.stringify(runs, null, 2), { flag: 'wx' });
  await fs.rename(temp, RUNS_FILE);
  return run;
}

module.exports = { readRuns, findRun, submitToBank, saveRun };
