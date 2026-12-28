import {
  filterNextActions,
  getReplyActions,
  getVoteAmounts,
  orderNextActions,
} from "@/components/next-action/nextAction.helpers";
import { ApiNotificationCause } from "@/generated/models/ApiNotificationCause";
import type { ApiWave } from "@/generated/models/ApiWave";
import type { ExtendedDrop } from "@/helpers/waves/drop.helpers";
import type { TypedNotification } from "@/types/feed.types";

const drop = (id: string) => ({ id, wave: { id: "wave" } });
const notification = (
  id: number,
  cause: ApiNotificationCause,
  dropIds: string[],
  readAt: number | null = null
) =>
  ({
    id,
    cause,
    read_at: readAt,
    related_drops: dropIds.map(drop),
  }) as unknown as TypedNotification;
const wave = (id: string, unread: number) =>
  ({
    id,
    name: id,
    metrics: { your_unread_drops_count: unread, latest_drop_timestamp: 5 },
  }) as unknown as ApiWave;

const replies = getReplyActions([
  notification(1, ApiNotificationCause.DropReplied, ["mine", "theirs"]),
]);
const everything = {
  replies,
  voteDrop: { id: "art" } as ExtendedDrop,
  catchUpWaves: [wave("quiet", 0), wave("busy", 3)],
  updateWave: wave("news", 1),
  done: new Set<string>(),
  later: [] as string[],
};
const ids = (overrides: Partial<typeof everything> = {}) =>
  orderNextActions({ ...everything, ...overrides }).map(({ id }) => id);

describe("getReplyActions", () => {
  it("opens the answer, not the viewer's own post", () => {
    expect(replies).toMatchObject([
      { reason: "answered", notificationId: 1, drop: { id: "theirs" } },
    ]);
  });

  it("leaves out read messages and other causes, and lists a message once", () => {
    const actions = getReplyActions([
      notification(4, ApiNotificationCause.IdentityMentioned, ["a"]),
      notification(3, ApiNotificationCause.DropReplied, ["mine", "a"]),
      notification(2, ApiNotificationCause.DropQuoted, ["b"], 99),
      notification(1, ApiNotificationCause.DropVoted, ["c"]),
    ]);
    expect(actions.map(({ id }) => id)).toEqual(["reply:a"]);
  });
});

describe("orderNextActions", () => {
  it("puts people first, then a vote, new posts, news and a prompt to post", () => {
    expect(ids()).toEqual([
      "reply:theirs",
      "vote:art",
      "catchUp:busy",
      "update:5",
      "post",
    ]);
  });

  it("moves later to the end in the order it was pressed", () => {
    expect(ids({ later: ["vote:art", "reply:theirs"] })).toEqual([
      "catchUp:busy",
      "update:5",
      "post",
      "vote:art",
      "reply:theirs",
    ]);
  });

  it("drops finished actions", () => {
    expect(ids({ done: new Set(["reply:theirs", "post"]) })).toEqual([
      "vote:art",
      "catchUp:busy",
      "update:5",
    ]);
  });

  it("always has something to do for a new account", () => {
    expect(
      ids({
        replies: [],
        voteDrop: null,
        catchUpWaves: [],
        updateWave: null,
      } as never)
    ).toEqual(["post"]);
  });
});

it("filters by action", () => {
  const actions = orderNextActions(everything);
  expect(filterNextActions(actions, "all")).toHaveLength(5);
  expect(filterNextActions(actions, "vote").map(({ id }) => id)).toEqual([
    "vote:art",
  ]);
});

describe("getVoteAmounts", () => {
  it("starts with the last amount used and never offers more than is left", () => {
    expect(
      getVoteAmounts({
        recentAmounts: [500, 100, 9000],
        latestUsedAmount: 100,
        defaultAmount: 10,
        power: 1000,
      })
    ).toEqual([100, 500]);
  });

  it("uses the default before a first vote", () => {
    expect(
      getVoteAmounts({
        recentAmounts: [],
        latestUsedAmount: null,
        defaultAmount: 10,
        power: 1000,
      })
    ).toEqual([10]);
  });
});
