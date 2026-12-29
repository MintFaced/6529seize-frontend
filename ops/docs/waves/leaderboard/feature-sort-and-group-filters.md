# Wave Leaderboard Sort and Filters

## Overview

Use leaderboard header filters to:

- reorder drops with `Sort`
- switch The Memes Main Stage between `Art` and `Proposed contributions`
- narrow curation-wave results with ETH bounds from `Filters`

`Sort` is saved per wave in local browser storage. Price filters are local-only
UI state.

## Location in the Site

- `Leaderboard` tab header on `/waves/{waveId}`.
- `Leaderboard` tab header on `/messages/{waveId}`.
- Legacy wave links (`/waves?wave={waveId}`) redirect to `/waves/{waveId}` and
  keep other query params. Price-query params are ignored by leaderboard header
  state.

## Entry Points

- Open `/waves/{waveId}` and switch to `Leaderboard`.
- Open `/messages/{waveId}` and switch to `Leaderboard`.
- Change `Sort`.
- In curation waves, open `Filters` and set `Minimum ETH` and/or `Maximum ETH`.

## Control Behavior

- `Sort` is always visible in the leaderboard header.
- Below 768px, ordinary wave view-mode tabs and the sort dropdown share one
  row with matching heights. Main Stage retains its own toolbar layout.
- On wider layouts, `Sort` uses compact pill tabs. Main Stage keeps a compact
  dropdown after its `Art` and `Proposed contributions` switch.
- `Art` lists every submission except those whose artist marked `Additional
Action`. `Proposed contributions` lists only those, with the artist's plan on
  each grid card. Each work appears in one place. Its rank and votes are the
  same as before.
- The place is in the URL. `?show=contributions` opens `Proposed contributions`,
  so a menu or a post can link to it. No value, or an unknown one, opens `Art`.
- The API returns the full list of proposed contributions, including later
  pages. `Art` loads the full leaderboard and leaves the marked works out, so
  older works that never answered the question stay in it. Sorting and grid/list
  view work the same in both places. On narrow screens the controls wrap.
- `Sort` options are:
  - all waves: `Current Vote`, `Hot`, `Newest`
  - waves with `time_lock_ms`: `Projected Vote`, ordered by the weighted score
    at the next selection checkpoint. Recent votes may have less weight at that
    checkpoint, so this can differ from raw vote totals.
    Rank badges in this view show each submission's position in the projected
    results, including across loaded pages. With a filter active, positions are
    within the filtered results. `Art` keeps full-leaderboard positions. Switching back to `Current Vote` restores the
    current-vote ranks; recorded winner places stay unchanged.
  - curation waves only: `Price`
- In tab layout, the active sort stays filled and brighter than the inactive
  options so the current mode remains easy to scan.
- Inactive sort tabs keep a darker filled background and brighten on hover
  before selection.
- In curation waves, `Filters` toggles a panel with `Minimum ETH` and
  `Maximum ETH` inputs.
- Price changes commit on `Enter`, on input blur, or after a short typing pause.
- `Clear filters` resets both price bounds.
- On narrow layouts, curation action controls can switch to compact icon mode
  and can move beside the price inputs when wrapping is needed.
- Header layout is width-based:
  - tries view-mode tabs + `Sort` tabs
  - falls back to `Sort` dropdown
  - enables horizontal control-row scroll if dropdown layout does not fit

## User Journey

1. Open `Leaderboard`.
2. Pick a `Sort` mode.
3. Optional (curation waves): open `Filters` and set min/max ETH bounds.
4. Compare results in the current leaderboard view mode.

## Common Scenarios

- On Main Stage, select `Proposed contributions` to find artists promising an
  event, donation, physical item, airdrop, or another deliverable. Read the plan
  on the card, or open the artwork for all of it. The promise does not verify
  approval or fulfillment.
- Change the sort order, or switch between grid and list, in either place.

## Edge Cases

- Some sort/price combinations validly return empty results.
- If there are no proposed contributions, the empty state says:
  `No proposed contributions right now.`
- URL `min_price` and `max_price` values are not used by leaderboard header UI.
- If both price bounds are set in reverse order (`min > max`), request bounds
  are normalized before fetch.
- If a saved sort is `Projected Vote` but the wave has no `time_lock_ms`, the
  leaderboard resets that wave's saved sort to `Current Vote`.

## Failure and Recovery

- Any sort or price change triggers a fresh leaderboard query.
- If loading fails, use `Retry`. A failed filtered request does not show unfiltered
  cards as matches. Changing the filter starts its own result set.
- If controls are clipped on small widths, scroll the controls row horizontally.
- If price filtering looks wrong, use `Clear filters` to reset ETH bounds.

## Limitations / Notes

- Sort and price changes only affect leaderboard presentation.
- Sort preference is local per wave and browser, and is not part of the URL.
- `Art` and `Proposed contributions` are on Main Stage only. A link or a refresh
  keeps the place.
- Price filters are not URL-synced and reset with wave-context remounts
  (for example changing to another wave thread).
- Curation price filtering uses ETH values.

## Related Pages

- [Wave Leaderboards Index](README.md)
- [Waves Index](../README.md)
- [Wave Leaderboard Drop Entry and Eligibility](feature-drop-entry-and-eligibility.md)
- [Wave Leaderboard Drop States](feature-drop-states.md)
- [Wave Leaderboard Gallery Cards](feature-gallery-cards.md)
- [Wave Leaderboard Results Timeline](feature-decision-timeline.md)
- [Wave Drop Vote Slider](../drop-actions/feature-vote-slider.md)
- [Docs Home](../../README.md)
