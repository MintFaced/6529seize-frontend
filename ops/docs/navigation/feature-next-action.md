# Next

## Overview

`/next` opens the thing you are most likely to do now, ready to do. You reply,
vote or post there, and the page moves on to the next one. You don't have to
find the wave first.

## Location in the Site

- On the web, `Waves` in the side rail opens it at `/waves` for anyone signed in.
  Signed-out visitors keep the public page there.
- `/next` opens the same page everywhere, including the native app, where
  `/waves` is still the list of waves.
- It is personal, so you must be connected and have a profile.

## What Comes First

The order is the same for everyone. What fills it depends on you:

1. Unread replies to you, mentions of you and quotes of your posts, newest
   first. Direct messages stay in `DMs`.
2. A Main Stage artwork you haven't voted on, while you have votes to use.
3. New posts in the three waves you posted in last.
4. A new founder update in Announcements.
5. A prompt to post. New accounts start here.

`Why this first?` gives the reason in one line.

## User Journey

1. Read the open item.
2. Reply, vote, or press `Later` to move it to the end of the list.
3. The next item opens. Everything still waiting is listed under `Then`, and you
   can press any of them to open it now.

`Everything`, `Reply`, `Vote` and `Post` limit the page to one kind of action.

## First Visit

Someone who has never posted, with nobody waiting on them, meets GMonster at the
top of `/next`. GMonster is The Memes #62 by Marco Mori, and the credit links to
the card wherever the character appears.

1. `Show me` starts three stops: maybe's dive bar, the art on Main Stage, and
   Announcements. `Skip the tour` ends it at any point.
2. GMonster stays beside the page at each stop and doesn't take focus. It shows
   only at the current stop. Leave, and `/next` offers `Carry on`.
3. The last stop returns to `/next`, which says to start there from now on.

The visit is remembered in the browser, so it can show once more on another
device until that person posts.

## The Menu of Places

On the web this menu takes the place of the list of waves, beside every wave.
The order never changes, so people can learn it:

| Menu                           | Opens                                      |
| ------------------------------ | ------------------------------------------ |
| Next                           | `/next`                                    |
| Get to know people             | maybe's dive bar                           |
| Something doesn't work         | 6529 Tech Feedback                         |
| Project founder updates        | Announcements                              |
| Run a validator                | Ministry of Validation                     |
| Art offered to the Network     | Main Stage leaderboard, art                |
| Proposed contributions to dGDP | Main Stage leaderboard, additional actions |
| Explore other projects         | `/discover`, for every other wave          |

## Looks

Dark is the default. Below the menu, `Light` and `Paper` change this page only,
and the browser remembers the choice.

- Paper is ink on warm paper, with a book typeface and square corners. It needs a
  desktop width; a narrower screen shows it as Light.
- The site's side rail, footer and any menu that opens above the page stay dark.
- `components/next-action/NextLooks.module.css` swaps the site's dark utilities
  inside this page. If the whole site gets a light look, move the colours into the
  Tailwind palette and delete that file.

## States and Failures

- If replies don't load, the page says so and still offers the rest.
- If a vote doesn't go through, the artwork stays open with a message.
- If a message can't be marked as read, the page says so. It can show again the
  next time you open `/next`.
- With nothing left in a filter, the page says `Nothing here right now.`
- `Later` and finished items are kept until you leave the page.

## Limits

- `Skip` on an artwork uses quick vote's skip, so it moves to a later round.
- The wave ids for maybe's dive bar, Tech Feedback and Ministry of Validation are
  in `components/next-action/useNextPlaces.ts`. Announcements and Main Stage come
  from the API's settings.
