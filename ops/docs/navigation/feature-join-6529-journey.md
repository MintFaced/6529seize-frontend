# Join 6529 Journey

## Summary

`/join-6529` is a product-native onboarding hub for new and returning users. It
explains why someone would join 6529, gives a short path through wallet/profile
setup and Waves, then keeps participation, collection, and subscription minting
as later optional paths.

## User State

The page reads the active wallet, wallet authentication, and connected profile
to choose a lightweight onboarding state.

- No active wallet: the current action connects a wallet.
- Active wallet without valid auth: the current action requests wallet auth.
- Authenticated wallet without profile: the current action opens
  `/network/identity`, where identities are created since the move to the 6529
  Network. Before the move it opens the wallet's own page.
- Profiles with a connected profile are treated as logged in and are directed
  back to public Waves at `/waves` so the complete state keeps the journey
  focused on exploration.

The Join page does not add a separate progress API endpoint. For logged-in
profiles, it reuses identity activity and collected stats to complete two
optional steps:

- Participate is complete when the identity has at least one public Wave drop
  in the 365-day activity window.
- Collect is complete when the identity has a positive Memes, NextGen, or
  Gradients balance.

If either fact is unavailable, that optional step remains pending.

With no wallet connected, the second step's link also opens `/network/identity`,
which asks for a wallet. In a Wave, the message box of a wallet with no profile
links there too.

## Progress

The journey shows five visible steps:

1. Connect a wallet.
2. Create your identity.
3. Look around.
4. Hold a Meme.
5. Claim your name.

A name (handle) needs 1,000 TDH from wallets that have been in the identity for
30 days, and a Wave's message box needs a name. The last step says so and draws
the wait for 1, 2 and 3 new Memes. The figures are in `app/join/daysToName.ts`:
update them when the network's rule or the newest cards' TDH rate changes.
Before identities move to the 6529 Network, the last step is Participate, with
no chart.

The Hold a Meme step covers minting active drops, collecting on secondary markets, and
setting up subscription minting for future Meme Cards. Logged-out visitors see
the marketing timeline without progress chrome and the first step highlighted as
the next action. Connected or logged-in users see progress state for the same
timeline.

## Related Actions

The compact focus area links users to:

- The Memes Main Stage Wave at
  `/waves/b6128077-ea78-4dd9-b381-52c4eadb2077?divider=1167698`.
- Public Waves at `/waves`.
- Subscription minting through the current profile's `/{user}/subscriptions`
  route when a connected profile identity is available, with
  `/open-data/meme-subscriptions` as the wallet-only or logged-out information
  fallback.
- Delegation at `/safe-collecting`.
- Public Waves for asking `@help6529`.

## Notes

In the iOS app, the Collect step, subscription card, logged-in subscription action,
and purchasing FAQs are omitted entirely. The wallet FAQ describes browsing,
profiles, posting, and voting. Progress counts only the four visible steps;
there is no unavailable banner or empty card. The web and Android retain
the full journey.

The route is available at `/join-6529`; `/join` redirects there for compatibility.

Join 6529 uses the first supported browser language where translations are
available. Missing labels and instructions appear in US English.
