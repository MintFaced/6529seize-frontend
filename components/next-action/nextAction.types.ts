import type { ApiDrop } from "@/generated/models/ApiDrop";
import type { ApiWave } from "@/generated/models/ApiWave";
import type { ExtendedDrop } from "@/helpers/waves/drop.helpers";

export type NextReplyReason = "answered" | "mentioned" | "quoted";

export type NextReplyAction = {
  readonly kind: "reply";
  readonly id: string;
  readonly notificationId: number;
  readonly reason: NextReplyReason;
  readonly drop: ApiDrop;
};

export type NextVoteAction = {
  readonly kind: "vote";
  readonly id: string;
  readonly drop: ExtendedDrop;
};

export type NextCatchUpAction = {
  readonly kind: "catchUp";
  readonly id: string;
  readonly wave: ApiWave;
};

export type NextUpdateAction = {
  readonly kind: "update";
  readonly id: string;
  readonly wave: ApiWave;
};

export type NextPostAction = { readonly kind: "post"; readonly id: string };

export type NextAction =
  | NextReplyAction
  | NextVoteAction
  | NextCatchUpAction
  | NextUpdateAction
  | NextPostAction;

export type NextFilter = "all" | "reply" | "vote" | "post";
