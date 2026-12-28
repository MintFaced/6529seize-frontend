"use client";

import "@/i18n/namespaces/next-action";
import { useMemesWaveFooterStats } from "@/hooks/useMemesWaveFooterStats";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import useDeviceInfo from "@/hooks/useDeviceInfo";
import { formatInteger } from "@/i18n/format";
import { t } from "@/i18n/messages";
import clsx from "clsx";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  NEXT_ROUTE,
  WAVES_ROUTE,
  useNextPlaces,
  type NextPlace,
  type NextPlaceId,
} from "./useNextPlaces";

const GROUP_STARTS: readonly NextPlaceId[] = ["people", "art", "explore"];

const getItemClasses = (active: boolean) =>
  clsx(
    "tw-flex tw-min-h-11 tw-items-center tw-justify-between tw-gap-3 tw-rounded-lg tw-px-3 tw-py-2 tw-no-underline tw-transition-colors tw-duration-150 focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-primary-400 motion-reduce:tw-transition-none",
    active
      ? "tw-bg-iron-800 tw-text-iron-50"
      : "tw-text-iron-200 active:tw-bg-iron-900 desktop-hover:hover:tw-bg-iron-900 desktop-hover:hover:tw-text-iron-50"
  );

function useActivePlace(places: readonly NextPlace[]): NextPlaceId | null {
  const pathname = usePathname();
  const showsContributions = useSearchParams().get("show") === "contributions";
  const matches = places.filter(({ href }) => {
    const path = href.split("?")[0];
    return pathname === path || pathname.startsWith(`${path}/`);
  });
  // Art and contributions share a route and differ by one parameter.
  const contributions = matches.find(({ id }) => id === "contributions");
  if (contributions && showsContributions) return contributions.id;
  return matches[0]?.id ?? null;
}

/** Next, then every place under the words people use for it. */
export default function NextPlacesMenu({
  waiting,
}: {
  readonly waiting?: number | undefined;
}) {
  const locale = useBrowserLocale();
  const places = useNextPlaces();
  const activePlace = useActivePlace(places);
  const { isApp } = useDeviceInfo();
  const pathname = usePathname();
  const isNext =
    pathname === NEXT_ROUTE || (pathname === WAVES_ROUTE && !isApp);
  const { isReady, uncastPower, votingLabel } = useMemesWaveFooterStats();

  return (
    <nav
      aria-label={t(locale, "nextAction.menu.label")}
      className="tw-flex tw-flex-col tw-gap-1"
    >
      <Link
        href={isApp ? NEXT_ROUTE : WAVES_ROUTE}
        aria-current={isNext ? "page" : undefined}
        className={getItemClasses(isNext)}
      >
        <span className="tw-text-base tw-font-semibold">
          {t(locale, "nextAction.title")}
        </span>
        {waiting ? (
          <span className="tw-text-sm tw-font-semibold tw-tabular-nums">
            {formatInteger(locale, waiting)}
          </span>
        ) : null}
      </Link>
      {places.map(({ id, href, labelKey, detailKey }) => (
        <div
          key={id}
          className={
            GROUP_STARTS.includes(id)
              ? "tw-mt-2 tw-border-0 tw-border-t tw-border-solid tw-border-white/10 tw-pt-3"
              : undefined
          }
        >
          <Link
            href={href}
            prefetch={false}
            aria-current={id === activePlace ? "page" : undefined}
            className={getItemClasses(id === activePlace)}
          >
            <span className="tw-flex tw-min-w-0 tw-flex-col">
              <span className="tw-text-sm tw-font-semibold tw-leading-5">
                {t(locale, labelKey)}
              </span>
              {detailKey && (
                <span className="tw-text-meta tw-leading-5 tw-text-iron-400">
                  {t(locale, detailKey)}
                </span>
              )}
            </span>
          </Link>
        </div>
      ))}
      {isReady && typeof uncastPower === "number" && votingLabel && (
        <p className="tw-m-0 tw-mt-4 tw-px-3 tw-text-sm tw-text-iron-300">
          {t(locale, "nextAction.votesToUse", {
            amount: formatInteger(locale, uncastPower),
            unit: votingLabel,
          })}
        </p>
      )}
    </nav>
  );
}
