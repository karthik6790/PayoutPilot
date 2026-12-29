# Track 03 — PayoutPilot – Fix the payment calculations

PayoutPilot calculates monthly payments for marketplace sellers. Some totals are wrong and payment runs can behave incorrectly. There are **11 intentional bugs**. Use [PAYOUT_RULES.md](PAYOUT_RULES.md) as the correct rules. Every amount must be accurate to the cent.

## Run the project

Open a terminal in this folder.

```sh
npm install
npm start
```

Open http://localhost:4103 in your browser. To clear earlier simulated payout runs, run `npm run reset` and restart the app.

## What must still work

Monthly summaries, seller payments, the order list with date filters and pages, totals on the screen, and running a payout only once per month. Repeating the same month must return the existing result (`replayed: true`).

The payments are simulated. No actual money is sent.

<details>
<summary>For testing through code: app API routes</summary>

- GET /api/periods
- GET /api/summary?period=YYYY-MM
- GET /api/payouts?period=YYYY-MM
- GET /api/orders?from=YYYY-MM-DD&to=YYYY-MM-DD&page=1&pageSize=10
- POST /api/payouts/run (JSON body: {"period":"YYYY-MM"})
- GET /api/payouts/runs

</details>

## How to work

1. Try the app and find a problem.
2. Find the reason in the code. Fix that reason, not just what you see on the screen.
3. Test the fix and make sure other features still work. Repeat.

## What to submit

- The fixed project in the private GitHub repository assigned by the organizers.
- `REPORT.md`: for each bug, write the problem, cause (file and line), what you changed, and how you tested it.
- `tests/`: one test for each fix that fails before and passes after the fix. `npm test` should run all tests.

## Rules

Keep the seed files in `data/` and `PAYOUT_RULES.md` unchanged. Do not submit generated `data/runs.json`. Do not edit this challenge brief. Do not disable features, hard-code answers or share solutions. AI tools are allowed; be ready to explain every fix yourself.

Accept the organizer’s collaborator invitation and push to your assigned private repository before the deadline. Do not create your own repository. Use the [participant instructions](https://github.com/dhanushveerla/rewind-2026#3-submit-through-github) for the GitHub steps. Finish by pushing the final tag after committing all changes:

```sh
git push
git tag -a final -m "submission"
git push origin final
```
