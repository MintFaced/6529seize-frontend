import type { ApiDrop } from "@/generated/models/ApiDrop";
import { ApiNotificationCause } from "@/generated/models/ApiNotificationCause";
import type { ApiWave } from "@/generated/models/ApiWave";
import type { ExtendedDrop } from "@/helpers/waves/drop.helpers";
import type { TypedNotification } from "@/types/feed.types";
import type {
  NextAction,
  NextFilter,
  NextReplyAction,
  NextReplyReason,
} from "./nextAction.types";

export const NEXT_REPLY_CAUSES = [
  ApiNotificationCause.DropReplied,
  ApiNotificationCause.IdentityMentioned,
  ApiNotificationCause.DropQuoted,
];

const POST_ACTION: NextAction = { kind: "post", id: "post" };

/** Unread answers, mentions and quotes, newest first, once per message. */
export function getReplyActions(
  notifications: readonly TypedNotification[]
): NextReplyAction[] {
  const seen = new Set<string>();
  const actions: NextReplyAction[] = [];
  for (const item of notifications) {
    if (item.read_at !== null) continue;
    let reason: NextReplyReason;
    let drop: ApiDrop | undefined;
    if (item.cause === ApiNotificationCause.DropReplied) {
      // The first drop is the viewer's own; the second answers it.
      reason = "answered";
      drop = item.related_drops[1];
    } else if (item.cause === ApiNotificationCause.IdentityMentioned) {
      reason = "mentioned";
      drop = item.related_drops[0];
    } else if (item.cause === ApiNotificationCause.DropQuoted) {
      reason = "quoted";
      drop = item.related_drops[0];
    } else {
      continue;
    }
    if (!drop || seen.has(drop.id)) continue;
    seen.add(drop.id);
    actions.push({
      kind: "reply",
      id: `reply:${drop.id}`,
      notificationId: item.id,
      reason,
      drop,
    });
  }
  return actions;
}

/**
 * One fixed order for everyone: people waiting on you, then a vote you can
 * still cast, places you talk in, founder news, and last a prompt to post.
 * "Later" sends an action to the end and "done" takes it off.
 */
export function orderNextActions({
  replies,
  voteDrop,
  catchUpWaves,
  updateWave,
  done,
  later,
}: {
  readonly replies: readonly NextReplyAction[];
  readonly voteDrop: ExtendedDrop | null;
  readonly catchUpWaves: readonly ApiWave[];
  readonly updateWave: ApiWave | null;
  readonly done: ReadonlySet<string>;
  readonly later: readonly string[];
}): NextAction[] {
  const actions: NextAction[] = [...replies];
  if (voteDrop) {
    actions.push({ kind: "vote", id: `vote:${voteDrop.id}`, drop: voteDrop });
  }
  for (const wave of catchUpWaves) {
    if (wave.metrics.your_unread_drops_count > 0) {
      actions.push({ kind: "catchUp", id: `catchUp:${wave.id}`, wave });
    }
  }
  if (updateWave && updateWave.metrics.your_unread_drops_count > 0) {
    actions.push({
      kind: "update",
      id: `update:${updateWave.metrics.latest_drop_timestamp}`,
      wave: updateWave,
    });
  }
  actions.push(POST_ACTION);
  return actions
    .filter((action) => !done.has(action.id))
    .map((action, index) => ({ action, index, turn: later.indexOf(action.id) }))
    .sort((a, b) => a.turn - b.turn || a.index - b.index)
    .map(({ action }) => action);
}

export function filterNextActions(
  actions: readonly NextAction[],
  filter: NextFilter
): NextAction[] {
  return actions.filter((action) => filter === "all" || action.kind === filter);
}

/** Put the last amount used first, so one press repeats it. */
export function getVoteAmounts({
  recentAmounts,
  latestUsedAmount,
  defaultAmount,
  power,
}: {
  readonly recentAmounts: readonly number[];
  readonly latestUsedAmount: number | null;
  readonly defaultAmount: number;
  readonly power: number;
}): number[] {
  const amounts = [latestUsedAmount ?? defaultAmount, ...recentAmounts];
  return [...new Set(amounts)]
    .filter((amount) => amount > 0 && amount <= power)
    .slice(0, 4);
}
