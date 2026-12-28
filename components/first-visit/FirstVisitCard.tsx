"use client";

import "@/i18n/namespaces/next-action";
import { useNextPlaces } from "@/components/next-action/useNextPlaces";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";
import { useRouter } from "next/navigation";
import { FIRST_VISIT_STOPS } from "./firstVisit.stops";
import GMonster, { GMONSTER_BUTTON, GMONSTER_QUIET_BUTTON } from "./GMonster";
import { setFirstVisitStep, type FirstVisitStep } from "./useFirstVisit";

/** GMonster on Next: the welcome, a way back in, and the end of the visit. */
export default function FirstVisitCard({
  step,
}: {
  readonly step: Exclude<FirstVisitStep, "done">;
}) {
  const locale = useBrowserLocale();
  const router = useRouter();
  const places = useNextPlaces();
  const credit = t(locale, "nextAction.firstVisit.credit");

  if (step === "end") {
    return (
      <GMonster text={t(locale, "nextAction.firstVisit.end")} credit={credit}>
        <button
          type="button"
          className={GMONSTER_BUTTON}
          onClick={() => setFirstVisitStep("done")}
        >
          {t(locale, "nextAction.firstVisit.endButton")}
        </button>
      </GMonster>
    );
  }

  const isNew = step === "new";
  const stop = isNew ? FIRST_VISIT_STOPS[0] : step;
  const href = places.find(({ id }) => id === stop)?.href;
  return (
    <GMonster
      text={t(
        locale,
        isNew
          ? "nextAction.firstVisit.welcome"
          : "nextAction.firstVisit.carryOn"
      )}
      credit={credit}
    >
      {href && (
        <button
          type="button"
          className={GMONSTER_BUTTON}
          onClick={() => {
            setFirstVisitStep(stop);
            router.push(href);
          }}
        >
          {t(
            locale,
            isNew
              ? "nextAction.firstVisit.start"
              : "nextAction.firstVisit.carryOnButton"
          )}
        </button>
      )}
      <button
        type="button"
        className={GMONSTER_QUIET_BUTTON}
        onClick={() => setFirstVisitStep("done")}
      >
        {t(locale, "nextAction.firstVisit.skip")}
      </button>
    </GMonster>
  );
}
