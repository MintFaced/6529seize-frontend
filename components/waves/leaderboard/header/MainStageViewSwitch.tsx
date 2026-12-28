"use client";

import {
  CONNECTED_TAB_LIST_CLASSES,
  getConnectedTabButtonClasses,
} from "@/components/utils/select/tabs/connectedTabStyles";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";

/** Switch Main Stage between art and proposed contributions. */
export function MainStageViewSwitch({
  contributionsOnly,
  onChange,
}: {
  readonly contributionsOnly: boolean;
  readonly onChange: (contributionsOnly: boolean) => void;
}) {
  const locale = useBrowserLocale();
  const options = [
    { value: false, label: t(locale, "memes.mainStage.art") },
    { value: true, label: t(locale, "memes.mainStage.contributions") },
  ];
  return (
    <fieldset
      className={`${CONNECTED_TAB_LIST_CLASSES} tw-m-0 tw-flex tw-min-w-0 tw-max-w-full`}
    >
      <legend className="tw-sr-only">
        {t(locale, "memes.mainStage.show")}
      </legend>
      {options.map(({ value, label }) => (
        <button
          key={label}
          type="button"
          aria-pressed={contributionsOnly === value}
          onClick={() => onChange(value)}
          className={getConnectedTabButtonClasses({
            isActive: contributionsOnly === value,
          })}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
}
