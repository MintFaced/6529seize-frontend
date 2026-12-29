"use client";

import { useAuth } from "@/components/auth/Auth";
import { useSeizeConnectContext } from "@/components/auth/SeizeConnectContext";
import { isDirectMessageNotification } from "@/components/brain/notifications/utils/notificationVisibility";
import { QueryKey } from "@/components/react-query-wrapper/ReactQueryWrapper";
import { getDefaultQueryRetry } from "@/components/react-query-wrapper/utils/query-utils";
import { useSeizeSettings } from "@/contexts/SeizeSettingsContext";
import { ApiProfileWaveActivityType } from "@/generated/models/ApiProfileWaveActivityType";
import type { ApiWave } from "@/generated/models/ApiWave";
import { useMemesQuickVoteQueue } from "@/hooks/useMemesQuickVoteQueue";
import { useNotificationsQuery } from "@/hooks/useNotificationsQuery";
import { useWaveById } from "@/hooks/useWaveById";
import { commonApiFetch } from "@/services/api/common-api";
import { getWaveQueryKey } from "@/services/api/wave-query";
import { fetchProfileWaveActivityPage } from "@/services/api/waves-v2-api";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import {
  getReplyActions,
  NEXT_REPLY_CAUSES,
  orderNextActions,
} from "./nextAction.helpers";

const RECENT_WAVES = 3;
const WAVE_STALE_TIME_MS = 60_000;
const QUICK_VOTE_SESSION_ID = 1;

/** Waves this person posted in last, with how much is new in each. */
function useCatchUpWaves(handle: string | null, skippedWaveIds: string[]) {
  const recent = useQuery({
    queryKey: [QueryKey.WAVES_V2, "next-recent", handle],
    queryFn: ({ signal }) =>
      fetchProfileWaveActivityPage({
        identity: handle ?? "",
        activityType: ApiProfileWaveActivityType.Recent,
        limit: RECENT_WAVES + skippedWaveIds.length,
        cursor: null,
        signal,
      }),
    enabled: handle !== null,
    staleTime: WAVE_STALE_TIME_MS,
    ...getDefaultQueryRetry(),
  });
  const waveIds = (recent.data?.waves ?? [])
    .map((wave) => wave.id)
    .filter((id) => !skippedWaveIds.includes(id))
    .slice(0, RECENT_WAVES);
  const waves = useQueries({
    queries: waveIds.map((waveId) => ({
      queryKey: getWaveQueryKey(waveId),
      queryFn: () => commonApiFetch<ApiWave>({ endpoint: `waves/${waveId}` }),
      staleTime: WAVE_STALE_TIME_MS,
      ...getDefaultQueryRetry(),
    })),
    combine: (results) => results.flatMap(({ data }) => (data ? [data] : [])),
  });
  return { waves, hasNeverPosted: recent.data?.waves.length === 0 };
}

/**
 * What this person is most likely to do next, from what 6529 already knows:
 * who wrote to them, what they can vote on, and where they talked last.
 */
export function useNextActions() {
  const { connectedProfile, activeProfileProxy } = useAuth();
  const { hasValidWalletAuth } = useSeizeConnectContext();
  const { seizeSettings } = useSeizeSettings();
  const handle =
    hasValidWalletAuth && !activeProfileProxy
      ? (connectedProfile?.handle ?? null)
      : null;
  const updatesWaveId = seizeSettings.announcements_wave_id;
  const mainStageWaveId = seizeSettings.memes_wave_id;
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());
  const [later, setLater] = useState<readonly string[]>([]);

  const notifications = useNotificationsQuery({
    identity: handle,
    cause: NEXT_REPLY_CAUSES,
  });
  const { rawItems } = notifications;
  const replies = useMemo(
    () =>
      getReplyActions(
        rawItems.filter((item) => !isDirectMessageNotification(item))
      ),
    [rawItems]
  );
  const vote = useMemesQuickVoteQueue({
    enabled: handle !== null,
    sessionId: QUICK_VOTE_SESSION_ID,
  });
  const { waves: catchUpWaves, hasNeverPosted } = useCatchUpWaves(
    handle,
    [updatesWaveId, mainStageWaveId].filter((id) => id !== null)
  );
  const { wave: updateWave } = useWaveById(updatesWaveId, {
    enabled: handle !== null,
  });

  const actions = useMemo(
    () =>
      orderNextActions({
        replies,
        voteDrop: (vote.uncastPower ?? 0) > 0 ? vote.activeDrop : null,
        catchUpWaves,
        updateWave: updateWave ?? null,
        done,
        later,
      }),
    [
      replies,
      vote.uncastPower,
      vote.activeDrop,
      catchUpWaves,
      updateWave,
      done,
      later,
    ]
  );
  const finish = useCallback((id: string) => {
    setDone((current) => new Set(current).add(id));
  }, []);
  const postpone = useCallback((id: string) => {
    setLater((current) => [...current.filter((item) => item !== id), id]);
  }, []);
  /** Bring one action to the front, as a press in the list does. */
  const [opened, setOpened] = useState<string | null>(null);

  return {
    actions,
    finish,
    postpone,
    opened,
    open: setOpened,
    vote,
    recentWaves: catchUpWaves,
    /** Nothing posted and nobody waiting: show them around first. */
    isNewcomer: hasNeverPosted && replies.length === 0,
    isLoading: handle !== null && notifications.isPending,
    hasReplyError: notifications.isError,
  };
}
