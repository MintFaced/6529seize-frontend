"use client";

import "@/i18n/namespaces/next-action";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";
import clsx from "clsx";
import { NEXT_LOOKS, useNextLook } from "./useNextLook";

export default function NextLookPicker() {
  const locale = useBrowserLocale();
  const { look, setLook } = useNextLook();
  return (
    <div
      role="group"
      aria-label={t(locale, "nextAction.look.label")}
      className="tw-mt-6 tw-flex tw-gap-1"
    >
      {NEXT_LOOKS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === look}
          onClick={() => setLook(option)}
          className={clsx(
            "tw-min-h-11 tw-rounded-lg tw-border-0 tw-px-3 tw-text-sm tw-font-semibold focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-primary-400",
            // Paper is a desktop look; a phone shows it as light.
            option === "paper" ? "tw-hidden lg:tw-block" : "tw-block",
            option === look
              ? "tw-bg-iron-800 tw-text-iron-50"
              : "tw-bg-transparent tw-text-iron-300 active:tw-bg-iron-900 desktop-hover:hover:tw-bg-iron-900"
          )}
        >
          {t(locale, `nextAction.look.${option}`)}
        </button>
      ))}
    </div>
  );
}
