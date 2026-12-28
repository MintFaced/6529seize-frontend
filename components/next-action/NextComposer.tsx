"use client";

import PrivilegedDropCreator, {
  DropMode,
} from "@/components/waves/PrivilegedDropCreator";
import SpinnerLoader from "@/components/common/SpinnerLoader";
import type { ApiDrop } from "@/generated/models/ApiDrop";
import { useWaveById } from "@/hooks/useWaveById";
import { ActiveDropAction } from "@/types/dropInteractionTypes";

const noop = () => {};

/** The wave composer, already set to the right wave and message. */
export default function NextComposer({
  waveId,
  replyTo,
  onSent,
  onCancelReply,
}: {
  readonly waveId: string;
  readonly replyTo?: ApiDrop | undefined;
  readonly onSent: () => void;
  readonly onCancelReply?: (() => void) | null | undefined;
}) {
  const { wave } = useWaveById(waveId);
  if (wave?.id !== waveId) return <SpinnerLoader />;
  return (
    <PrivilegedDropCreator
      activeDrop={
        replyTo
          ? {
              action: ActiveDropAction.REPLY,
              drop: replyTo,
              partId: replyTo.parts.at(0)?.part_id ?? 1,
            }
          : null
      }
      onCancelReplyQuote={onCancelReply ?? noop}
      onDropAddedToQueue={noop}
      onAllDropsAdded={onSent}
      wave={wave}
      dropId={null}
      fixedDropMode={DropMode.CHAT}
    />
  );
}
