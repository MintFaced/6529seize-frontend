import "@/i18n/namespaces/join-6529";

import { formatInteger } from "@/i18n/format";
import type { SupportedLocale } from "@/i18n/locales";

import { daysToName } from "./daysToName";
import { m } from "./page.utils";

const MEME_COUNTS = [1, 2, 3] as const;
const LONGEST_WAIT = daysToName(1);

/** How many days holding Memes takes to unlock a name, as bars. */
export function NameClock({ locale }: { readonly locale: SupportedLocale }) {
  return (
    <figure className="tw-m-0 tw-mt-4 tw-w-full tw-max-w-sm tw-text-start">
      <figcaption className="tw-text-xs tw-font-medium tw-leading-5 tw-text-iron-400">
        {m(locale, "join6529.name.chart")}
      </figcaption>
      <dl className="tw-m-0 tw-mt-2 tw-space-y-2.5">
        {MEME_COUNTS.map((memes) => {
          const days = daysToName(memes);
          return (
            <div key={memes}>
              <div className="tw-flex tw-justify-between tw-gap-4 tw-text-sm tw-leading-5">
                <dt className="tw-font-normal tw-text-iron-300">
                  {m(
                    locale,
                    memes === 1 ? "join6529.name.meme" : "join6529.name.memes",
                    { count: formatInteger(locale, memes) }
                  )}
                </dt>
                <dd className="tw-m-0 tw-font-semibold tw-tabular-nums tw-text-iron-50">
                  {m(locale, "join6529.name.days", {
                    days: formatInteger(locale, days),
                  })}
                </dd>
              </div>
              <div
                aria-hidden="true"
                className="tw-mt-1 tw-h-1.5 tw-overflow-hidden tw-rounded-full tw-bg-white/10"
              >
                <div
                  className="tw-h-full tw-rounded-full tw-bg-primary-300"
                  style={{ width: `${(days / LONGEST_WAIT) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </dl>
    </figure>
  );
}
