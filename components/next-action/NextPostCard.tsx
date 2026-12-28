"use client";

import "@/i18n/namespaces/next-action";
import type { ApiWave } from "@/generated/models/ApiWave";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";
import clsx from "clsx";
import { useState } from "react";
import NextComposer from "./NextComposer";
import NextSheet from "./NextSheet";
import { DIVE_BAR_WAVE_ID, TECH_FEEDBACK_WAVE_ID } from "./useNextPlaces";

/** Start with the wave this person used last; one press picks another. */
export default function NextPostCard({
  recentWaves,
  onSent,
}: {
  readonly recentWaves: readonly ApiWave[];
  readonly onSent: () => void;
}) {
  const locale = useBrowserLocale();
  const targets = new Map(
    recentWaves
      .filter((wave) => wave.chat.authenticated_user_eligible)
      .map((wave) => [wave.id, wave.name])
  );
  for (const [id, key] of [
    [DIVE_BAR_WAVE_ID, "nextAction.places.peopleDetail"],
    [TECH_FEEDBACK_WAVE_ID, "nextAction.places.problemsDetail"],
  ] as const) {
    if (!targets.has(id)) targets.set(id, t(locale, key));
  }
  const [chosen, setChosen] = useState<string | null>(null);
  const target = chosen ?? [...targets.keys()][0] ?? DIVE_BAR_WAVE_ID;

  return (
    <NextSheet
      title={t(locale, "nextAction.post.title")}
      detail={t(locale, "nextAction.post.where", {
        wave: targets.get(target) ?? "",
      })}
    >
      <div className="tw-space-y-5">
        <div
          role="group"
          aria-label={t(locale, "nextAction.post.target")}
          className="tw-flex tw-flex-wrap tw-gap-2"
        >
          {[...targets].map(([id, name]) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === target}
              onClick={() => setChosen(id)}
              className={clsx(
                "tw-min-h-11 tw-rounded-lg tw-border tw-border-solid tw-px-4 tw-text-sm tw-font-semibold focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-offset-2 focus-visible:tw-outline-primary-400",
                id === target
                  ? "tw-border-iron-50 tw-bg-iron-800 tw-text-iron-50"
                  : "tw-border-iron-700 tw-bg-transparent tw-text-iron-300 active:tw-bg-iron-900 desktop-hover:hover:tw-bg-iron-900"
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <NextComposer key={target} waveId={target} onSent={onSent} />
      </div>
    </NextSheet>
  );
}
