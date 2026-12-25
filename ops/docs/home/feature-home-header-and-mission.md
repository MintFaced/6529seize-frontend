# Home Header and Paths

## Overview

The homepage says what 6529 is for, then sends each visitor down one of three
paths. It opens with the headline `A human-protected network for
information-intensive organizations`.

## What a visitor sees on `/`

1. **Headline and three promises.** A tag under them says the network is in
   testing. It opens `/validator/guide`.
2. **Footprint map.** `One cloud` and `6529` switch between two ways to run the
   same 16 places. `Take a region down` shows what stops. The places are an
   example, and the figure says so.
3. **Actions.** `Choose your path` jumps to the paths. `Connect wallet` opens the
   wallet chooser. Both show only to visitors who aren't signed in.
4. **Paths.** Each card is one link.

   | Card                 | Opens                  |
   | -------------------- | ---------------------- |
   | Crypto native        | `/join-6529/crypto`    |
   | Enterprise CIO       | `/join-6529/cio`       |
   | Enterprise executive | `/join-6529/executive` |

5. **Trust.** The same payment twice: between two wallet addresses, and between
   two known identities. The names and numbers are examples.
6. **It started with art.** Today's Meme Card is folded inside.

Signed-in members see today's Meme Card open below the headline, and no fold.

The heart shortcut opens `/network/health`. It sits near the top right on
larger screens and in the header on phones.

## The paths

- **Crypto native.** Create a profile, pick 1, 10 or 100 Memes, then set up the
  subscription. Each stack shows its cost at 0.06529 ETH a card, how long it
  takes to arrive, and when its holder can claim a name. The iOS app shows the
  profile step and Waves only.
- **Enterprise CIO.** Six questions give a map in three columns: pilot first,
  plan for later and keep where it is. The rules are in
  `lib/join-pathways/cioMap.ts`. Answers stay in the browser.
- **Enterprise executive.** Five lessons, each with one figure. The last says
  where the network is today.

The CIO and executive paths end with an email form. It sends the address to
CheckID, which is run by MintFace and not by 6529. The CIO's answers go with it
only if the visitor ticks `Send my answers too`. If sending fails, the address
stays in the field and the page links to `/about/contact-us`.

## Languages

New lines show in US English until `6529-translate` is synced.

## Related Pages

- [Home Index](README.md)
- [Home Latest Drop](feature-home-latest-drop-and-coming-up.md)
- [Join 6529](../navigation/feature-join-6529-journey.md)
