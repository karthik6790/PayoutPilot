const fs = require('fs');
const path = require('path');

const dir = process.env.LEDGER_DATA_DIR || path.join(__dirname, '..', 'data');
const read = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));

module.exports = {
  orders: read('orders.json'),
  refunds: read('refunds.json'),
  rates: read('rates.json'),
  sellers: read('sellers.json'),
};
