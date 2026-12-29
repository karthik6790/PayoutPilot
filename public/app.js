const $ = (sel) => document.querySelector(sel);
const state = { period: null, page: 1, pageSize: 10, from: '', to: '', total: 0 };

async function api(path, options) {
  const res = await fetch(path, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

const fmt = (value) => {
  const n = Number(value);
  return `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

function cell(text, cls) {
  const td = document.createElement('td');
  td.textContent = text;
  if (cls) td.className = cls;
  return td;
}

async function loadSummary() {
  const s = await api(`/api/summary?period=${state.period}`);
  for (const key of ['gross', 'fees', 'refunds', 'net']) $(`#${key}`).textContent = fmt(s[key]);
  const { payouts } = await api(`/api/payouts?period=${state.period}`);
  $('#payouts').replaceChildren(...payouts.map((p) => {
    const tr = document.createElement('tr');
    tr.append(cell(p.seller), cell(fmt(p.net), `num ${Number(p.net) < 0 ? 'neg' : ''}`), cell(fmt(p.payout), 'num'));
    return tr;
  }));
}

async function loadOrders() {
  const params = new URLSearchParams({ page: state.page, pageSize: state.pageSize });
  if (state.from) params.set('from', state.from);
  if (state.to) params.set('to', state.to);
  const data = await api(`/api/orders?${params}`);
  state.total = data.total;
  $('#orders').replaceChildren(...data.orders.map((o) => {
    const tr = document.createElement('tr');
    tr.append(cell(o.id), cell(o.sellerId), cell(o.createdAt.replace('T', ' ').slice(0, 16)), cell(`${o.amount} ${o.currency}`, 'num'), cell(fmt(o.usd), 'num'));
    return tr;
  }));
  const pages = Math.max(1, Math.ceil(state.total / state.pageSize));
  $('#page-info').textContent = `Page ${state.page} of ${pages} (${state.total} orders)`;
  $('#prev').disabled = state.page <= 1;
  $('#next').disabled = state.page >= pages;
}

$('#period').addEventListener('change', (e) => {
  state.period = e.target.value;
  $('#run-msg').textContent = '';
  loadSummary();
});

$('#filter').addEventListener('submit', (e) => {
  e.preventDefault();
  state.from = e.target.from.value;
  state.to = e.target.to.value;
  state.page = 1;
  loadOrders();
});

$('#prev').addEventListener('click', () => { state.page -= 1; loadOrders(); });
$('#next').addEventListener('click', () => { state.page += 1; loadOrders(); });

$('#run').addEventListener('click', async () => {
  try {
    const { run, replayed } = await api('/api/payouts/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ period: state.period }),
    });
    $('#run-msg').textContent = replayed
      ? `Already paid: batch ${run.batchId}`
      : `Sent ${run.transfers} transfers in batch ${run.batchId}`;
  } catch (err) {
    $('#run-msg').textContent = err.message;
  }
});

(async () => {
  const { periods } = await api('/api/periods');
  $('#period').replaceChildren(...periods.map((p) => new Option(p, p)));
  state.period = periods[periods.length - 1];
  $('#period').value = state.period;
  await Promise.all([loadSummary(), loadOrders()]);
})();
