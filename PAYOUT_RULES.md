# PayoutPilot payout rules (source of truth)

Finance signed off on these rules. Where the code and this document disagree, **this document wins**.

## Money

1. All money is handled in **integer cents**. Amounts in the data files are decimal strings (`"19.99"`).
2. Rounding is **half away from zero** to the nearest cent, applied at the exact steps listed below and nowhere else.
3. API responses return money as strings with exactly two decimals (`"1234.50"`, `"-12.00"`).

## Currency conversion

4. `data/rates.json` lists how many **USD one unit of the currency buys** (`"EUR": 1.09` means 1 EUR = 1.09 USD).
5. Each order is converted to USD once: `usdCents = round(orderCents x rate)`.
6. A refund is converted with the rate of its **original order's currency**: `round(refundCents x rate)`.

## Fees

7. Processing fee per order: **2.9% of the order's USD amount, rounded to the cent, plus 30 cents**. Fees are charged per order, then summed.
8. Fees are **not** returned when an order is refunded.

## Periods

9. Settlement periods are calendar months in **America/New_York** time, not UTC. An order placed at `2026-12-01T03:15:00Z` is a November order.
10. Orders count in the period they were created. Refunds count in the period the refund was created, not the order's period.

## Refunds

11. The payment processor retries webhooks, so `refunds.json` can contain the same `refundId` more than once. Each `refundId` counts **once**.

## Seller net and payout

12. `net = gross - fees - refunds` for each seller in a period.
13. The payout for a period is `max(0, net + carriedBalance)`.
14. If `net + carriedBalance` is negative, the payout is `0.00` and the **negative amount carries into the next period**. A seller's carried balance starts at 0 in the first period that has data.

## Orders list

15. `GET /api/orders?from=YYYY-MM-DD&to=YYYY-MM-DD` includes both boundary days in full (UTC dates). Pages start at `page=1`.

## Payout runs

16. `POST /api/payouts/run` sends money. Each period must be paid **exactly once**, even if the button is double-clicked, the request is retried, or two finance users click at the same moment. A repeat request returns the original run with `replayed: true`.
