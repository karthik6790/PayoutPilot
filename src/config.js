module.exports = {
  port: Number(process.env.PORT) || 4103,
  // Processing fee: 2.9% + $0.30 per order (see PAYOUT_RULES.md).
  feeRate: 0.029,
  feeFixed: 0.3,
  settlementTimeZone: 'America/New_York',
};
