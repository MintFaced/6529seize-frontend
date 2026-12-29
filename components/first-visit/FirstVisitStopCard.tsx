"use client";

import "@/i18n/namespaces/next-action";
import {
  NEXT_ROUTE,
  useNextPlaces,
} from "@/components/next-action/useNextPlaces";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t, type MessageKey } from "@/i18n/messages";
import { usePathname, useRouter } from "next/navigation";
import { FIRST_VISIT_STOPS, type FirstVisitStop } from "./firstVisit.stops";
import GMonster, { GMONSTER_BUTTON, GMONSTER_QUIET_BUTTON } from "./GMonster";
import { setFirstVisitStep } from "./useFirstVisit";

const TEXT_KEYS: Record<FirstVisitStop, MessageKey> = {
  people: "nextAction.firstVisit.people",
  art: "nextAction.firstVisit.art",
  updates: "nextAction.firstVisit.updates",
};
const NEXT_KEYS: Record<FirstVisitStop, MessageKey> = {
  people: "nextAction.firstVisit.peopleNext",
  art: "nextAction.firstVisit.artNext",
  updates: "nextAction.firstVisit.updatesNext",
};

/**
 * Stays beside the page without covering its composer or taking focus. It
 * shows only at the current stop, so wandering off is fine: Next offers the
 * way back in.
 */
export default function FirstVisitStopCard({
  stop,
}: {
  readonly stop: FirstVisitStop;
}) {
  const locale = useBrowserLocale();
  const pathname = usePathname();
  const router = useRouter();
  const places = useNextPlaces();
  const hrefOf = (id: FirstVisitStop) =>
    places.find((place) => place.id === id)?.href;

  const path = hrefOf(stop)?.split("?")[0];
  const isHere =
    path !== undefined &&
    (pathname === path || pathname.startsWith(`${path}/`));
  if (!isHere) return null;

  const position = FIRST_VISIT_STOPS.indexOf(stop);
  const following = FIRST_VISIT_STOPS.slice(position + 1).find(hrefOf);

  return (
    <aside
      aria-label={t(locale, "nextAction.firstVisit.label")}
      className="tailwind-scope tw-fixed tw-right-3 tw-top-[calc(env(safe-area-inset-top,0px)+4.5rem)] tw-z-50 tw-w-[min(19rem,calc(100vw-6.5rem))] sm:tw-bottom-28 sm:tw-right-6 sm:tw-top-auto"
    >
      <GMonster
        small
        text={t(locale, TEXT_KEYS[stop])}
        credit={t(locale, "nextAction.firstVisit.credit")}
        progress={t(locale, "nextAction.firstVisit.progress", {
          current: position + 1,
          total: FIRST_VISIT_STOPS.length,
        })}
      >
        <button
          type="button"
          className={GMONSTER_BUTTON}
          onClick={() => {
            setFirstVisitStep(following ?? "end");
            router.push((following && hrefOf(following)) ?? NEXT_ROUTE);
          }}
        >
          {t(locale, NEXT_KEYS[stop])}
        </button>
        <button
          type="button"
          className={GMONSTER_QUIET_BUTTON}
          onClick={() => setFirstVisitStep("done")}
        >
          {t(locale, "nextAction.firstVisit.skip")}
        </button>
      </GMonster>
    </aside>
  );
}
