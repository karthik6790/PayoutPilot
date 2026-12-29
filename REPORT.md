# RE\:WIND 2026 — Project Report

**Team / Solo name:** [touch grass]
**Project / Track:** PayoutPilot — FinTech
**Repository URL:** [https://github.com/karthik6790/PayoutPilot.git](https://github.com/karthik6790/PayoutPilot.git)

## 1. Problem Understanding

PayoutPilot is a payment and seller settlement application that calculates seller earnings, processing fees, refunds and payouts. During testing, we identified issues in financial calculations, refund handling, date filtering, pagination and duplicate payout processing.

## 2. Bug Fixes

### Bug 01 — Incorrect FX Conversion

- **Problem:** Currency conversion produced incorrect USD amounts.
- **Root cause:** `src/ledger.js` divided by the exchange rate instead of multiplying.
- **Fix:** Corrected the conversion formula.
- **Verification:** FX conversion test passed.

### Bug 02 — Incorrect Money Precision

- **Problem:** Money calculations could produce inaccurate decimal values.
- **Root cause:** Floating-point calculations were used for currency.
- **Fix:** Used integer cents and proper rounding.
- **Verification:** Money conversion and rounding test passed.

### Bug 03 — Incorrect Settlement Time Zone

- **Problem:** Settlement periods could use the wrong date boundaries.
- **Root cause:** Settlement calculations did not consistently use the required time zone.
- **Fix:** Applied America/New_York time-zone handling.
- **Verification:** Settlement period test passed.

### Bug 04 — Incorrect Processing Fee Percentage

- **Problem:** Processing fees were calculated using an incorrect percentage.
- **Root cause:** The percentage was interpreted incorrectly.
- **Fix:** Corrected the fee calculation to 2.9%.
- **Verification:** Processing fee percentage test passed.

### Bug 05 — Incorrect Fee Rounding

- **Problem:** Processing fees could differ due to rounding.
- **Root cause:** Rounding was not performed separately for each order.
- **Fix:** Rounded each order's fee before calculating the total.
- **Verification:** Per-order fee rounding test passed.

### Bug 06 — Incorrect Refund Calculation

- **Problem:** Refunds were not correctly subtracted from seller earnings.
- **Root cause:** Refund amounts were handled with the wrong sign.
- **Fix:** Corrected refund subtraction.
- **Verification:** Refund calculation test passed.

### Bug 07 — Duplicate Refund Processing

- **Problem:** Duplicate refund IDs could be counted more than once.
- **Root cause:** Refund IDs were not properly deduplicated.
- **Fix:** Added duplicate refund protection.
- **Verification:** Duplicate refund ID test passed.

### Bug 08 — Negative Balance Handling

- **Problem:** Negative seller balances were not properly carried forward.
- **Root cause:** Previous negative balances were not included in the next settlement period.
- **Fix:** Added negative balance carry-forward.
- **Verification:** Negative balance test passed.

### Bug 09 — Incorrect Pagination

- **Problem:** Pagination did not start correctly at page one.
- **Root cause:** The page index calculation was incorrect.
- **Fix:** Corrected pagination to use one-based page numbering.
- **Verification:** Pagination test passed.

### Bug 10 — Date Filter Boundary

- **Problem:** Orders on the final selected date could be excluded.
- **Root cause:** The date filter did not include the complete ending day.
- **Fix:** Corrected the date boundary handling.
- **Verification:** Date filter boundary test passed.

### Bug 11 — Duplicate Payout Requests

- **Problem:** Simultaneous payout requests could submit the same settlement period more than once.
- **Root cause:** Concurrent payout requests were not properly coordinated.
- **Fix:** Added protection to ensure a settlement period is submitted only once.
- **Verification:** Simultaneous payout request test passed.

## 3. Testing Summary

- **Test command:** `npm.cmd test`
- **Test results:** 11 passed, 0 failed.
- **Existing features checked:**
  - Dashboard loading and totals.
  - Payout replay prevention.
  - Orders date filtering.
  - Orders pagination.
  - Payout execution through the simulated bank integration.

## 4. Remaining Issues

No additional issues were identified in the tested scenarios. The bank integration is simulated and is not a live banking integration. The fixes have been tested against the 11 identified bugs, but this does not guarantee that every possible issue has been eliminated.

## 5. Approach and Learning

We inspected the project, identified problems, corrected the relevant code and added automated regression tests. AI tools were used to assist with understanding errors and suggesting fixes. We verified the changes by running the automated tests and manually checking the dashboard, filtering, pagination and payout behaviour.
