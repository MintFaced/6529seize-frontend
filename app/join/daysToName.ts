// What a new identity needs before it can claim a handle on the 6529 Network,
// and how long that takes. The rule is HANDLE_CLAIM's in the network's rules
// (handleMinTdh and handleSeasonDays, rule version 19).

export const NAME_MIN_TDH = 1000;
export const NAME_MIN_DAYS = 30;

/** TDH a day from one Meme at the newest cards' rate, before any boost (December 2026). */
const NEW_MEME_TDH_A_DAY = 12.7;

/** Days until an identity can claim a name, holding new Memes from day one. */
export function daysToName(memes: number): number {
  return Math.max(
    NAME_MIN_DAYS,
    Math.ceil(NAME_MIN_TDH / (memes * NEW_MEME_TDH_A_DAY))
  );
}
