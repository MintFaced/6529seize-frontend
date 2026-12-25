import { NAME } from "./nameRule";

/** What one Meme Card costs by subscription, in ETH. */
const MEME_PRICE_ETH = 0.06529;

export const MEME_STACKS = [1, 10, 100] as const;
export type MemeStack = (typeof MEME_STACKS)[number];

export const getStackCost = (count: MemeStack): number =>
  Number((count * MEME_PRICE_ETH).toFixed(5));

/**
 * Days until an identity can claim a handle when its cards arrive on
 * Mondays, Wednesdays and Fridays, counted from the first one.
 */
export function getDaysToName(count: MemeStack): number {
  const arrivals = Array.from(
    { length: count },
    (_, card) => Math.floor(card / 3) * 7 + (card % 3) * 2
  );
  let day = NAME.minimumDays;
  const weight = () =>
    arrivals.reduce(
      (total, arrival) =>
        total + Math.max(0, day - arrival) * NAME.tdhPerCardPerDay,
      0
    );
  while (weight() < NAME.minimumTdh) day += 1;
  return day;
}
