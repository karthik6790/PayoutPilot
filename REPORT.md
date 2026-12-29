# PayoutPilot bug-fix report

The seed files in `data/` and `PAYOUT_RULES.md` were left unchanged.

| # | Problem | Root cause | Fix | Test |
|---|---|---|---|---|
| 1 | FX conversion produced the wrong USD amount. | `src/ledger.js` divided by the rate even though rates are USD per currency unit. | Multiply source cents by the currency rate and round to cents. | FX conversion test |
| 2 | Money calculations used floating-point dollar values. | `src/ledger.js` used `parseFloat` and accumulated decimal dollars. | Parse amounts as integer cents and keep calculations in cents. | Integer-cent and half-away rounding test |
| 3 | Processing fees were far too high. | `src/config.js` configured `feeRate` as `2.9` instead of `0.029`. | Correct the rate and use it in the fee calculation. | Fee percentage test |
| 4 | Fees were not rounded at the required per-order step. | `src/ledger.js` calculated a decimal fee and rounded only when displaying totals. | Round the 2.9% component per order, then add the 30-cent fixed fee. | Per-order fee rounding test |
| 5 | Orders near midnight could be assigned to the wrong settlement month. | `src/ledger.js` used the UTC timestamp substring. | Derive the year and month in `America/New_York`. | New York settlement-period test |
| 6 | Refunds increased seller net instead of reducing it. | `src/ledger.js` added refunds in the net formula. | Calculate net as gross minus fees minus refunds. | Refund sign test |
| 7 | Retried refund webhooks could be counted more than once. | `src/ledger.js` processed every refund row without checking `refundId`. | Track refund IDs and count each ID once. | Duplicate refund test |
| 8 | A negative seller balance was not carried forward. | `src/ledger.js` calculated payouts from the current month's net only. | Carry negative balances into later periods and apply them before paying. | Carried-balance test |
| 9 | The first order page skipped the first page of records. | `src/ledger.js` used `page * pageSize` as the offset. | Use `(page - 1) * pageSize` for one-based pages. | Page-one pagination test |
| 10 | Orders on the selected end date after midnight were excluded. | `src/ledger.js` compared the timestamp directly to the date-only end value. | Compare the UTC calendar-date portion so the entire end date is included. | Inclusive end-date test |
| 11 | Two simultaneous payout requests could submit duplicate batches. | `server.js` checked for an existing run before either request had saved it. | Add a per-period in-flight promise in `src/payoutService.js`; concurrent callers await the same run. | Simultaneous payout test |

## Verification

Run `npm test`. The test suite contains one regression test for each of the 11 fixes.

The bank integration remains simulated, as specified by the challenge. No real money is transferred.
