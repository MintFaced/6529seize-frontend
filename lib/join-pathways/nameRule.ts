/**
 * What a new handle takes: 1,000 TDH from wallets that have been in the
 * identity for 30 days. The newest Meme Cards earn 12.71 TDH a day
 * (`hodl_rate` in the 6529 API, December 2026).
 */
export const NAME = {
  minimumTdh: 1000,
  minimumDays: 30,
  tdhPerCardPerDay: 12.71,
} as const;
