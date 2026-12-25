"use client";

import { useState } from "react";
import clsx from "clsx";

import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { formatInteger } from "@/i18n/format";
import { t } from "@/i18n/messages";
import {
  placeOnGrid,
  WORLD_COLUMNS,
  WORLD_DOTS,
  WORLD_ROWS,
} from "./worldDots";

type Mode = "cloud" | "network";

// An example footprint. The last four go down together.
const PLACES = [
  [37.8, -122.4], // San Francisco
  [19.4, -99.1], // Mexico City
  [-23.5, -46.6], // São Paulo
  [51.5, -0.1], // London
  [52.5, 13.4], // Berlin
  [6.5, 3.4], // Lagos
  [-33.9, 18.4], // Cape Town
  [19.1, 72.9], // Mumbai
  [1.3, 103.8], // Singapore
  [35.7, 139.7], // Tokyo
  [-39.6, 176.8], // Hastings, New Zealand
  [-33.9, 151.2], // Sydney
  [40.7, -74], // New York
  [39, -77.5], // Northern Virginia
  [41.9, -87.6], // Chicago
  [45.5, -73.6], // Montréal
] as const;
const REGION_SIZE = 4;
const HUB = 13;

const points = PLACES.map(([latitude, longitude]) =>
  placeOnGrid(latitude, longitude)
);
const isInRegion = (index: number) => index >= PLACES.length - REGION_SIZE;

// Each place links to its three nearest neighbours.
const MESH = [
  ...new Set([
    ...points.flatMap((from, index) =>
      points
        .map((to, other) => ({
          other,
          distance: Math.hypot(from.x - to.x, from.y - to.y),
        }))
        .filter(({ other }) => other !== index)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 3)
        .map(({ other }) =>
          [Math.min(index, other), Math.max(index, other)].join("-")
        )
    ),
    // the long links that join the continents
    "2-6",
    "5-7",
    "0-9",
    "3-12",
    "0-10",
  ]),
].map((pair) => pair.split("-").map(Number) as [number, number]);
const SPOKES = points
  .map((_, index): [number, number] => [HUB, index])
  .filter(([hub, index]) => hub !== index);

const LAND = WORLD_DOTS.flatMap((row, y) =>
  [...row].flatMap((cell, x) =>
    cell === "#" ? [`M${x + 0.5} ${y + 0.5}h0`] : []
  )
).join("");

const curve = ([a, b]: readonly [number, number]) => {
  const from = points[a];
  const to = points[b];
  if (!from || !to) return "";
  const lift = Math.hypot(from.x - to.x, from.y - to.y) * 0.16;
  return `M${from.x} ${from.y}Q${(from.x + to.x) / 2} ${(from.y + to.y) / 2 - lift} ${to.x} ${to.y}`;
};

/**
 * The same offices, run from one cloud region or from a network. Take a
 * region down to see what each one does.
 */
export function FootprintFigure({
  className,
}: {
  readonly className?: string | undefined;
}) {
  const locale = useBrowserLocale();
  const [mode, setMode] = useState<Mode>("network");
  const [isDown, setIsDown] = useState(false);
  const isUp = (index: number) =>
    !isDown || (mode === "network" && !isInRegion(index));
  const total = PLACES.length;
  const up = isDown ? total - REGION_SIZE : total;
  const status = (() => {
    if (mode === "cloud") {
      return t(
        locale,
        isDown ? "home.footprint.cloudDown" : "home.footprint.cloudUp"
      );
    }
    return t(
      locale,
      isDown ? "home.footprint.networkDown" : "home.footprint.networkUp",
      { up: formatInteger(locale, up), total: formatInteger(locale, total) }
    );
  })();
  const failed = mode === "cloud" && isDown;

  return (
    <figure
      className={clsx(
        "tw-m-0 tw-overflow-hidden tw-rounded-2xl tw-border tw-border-solid tw-border-white/[0.08] tw-bg-iron-950",
        className
      )}
    >
      <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-2 tw-px-4 tw-pt-4">
        <fieldset className="tw-m-0 tw-flex tw-min-w-0 tw-rounded-lg tw-border-0 tw-bg-white/[0.06] tw-p-1">
          <legend className="tw-sr-only">
            {t(locale, "home.footprint.label")}
          </legend>
          {(["cloud", "network"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={mode === option}
              onClick={() => setMode(option)}
              className="tw-min-h-8 tw-rounded-md tw-border-0 tw-bg-transparent tw-px-3 tw-text-xs tw-font-semibold tw-text-iron-400 tw-transition-colors aria-pressed:tw-bg-iron-50 aria-pressed:tw-text-iron-950 focus-visible:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-400 desktop-hover:hover:tw-text-iron-100 desktop-hover:aria-pressed:hover:tw-text-iron-950 motion-reduce:tw-transition-none"
            >
              {t(
                locale,
                option === "cloud"
                  ? "home.footprint.cloud"
                  : "home.footprint.network"
              )}
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          aria-pressed={isDown}
          onClick={() => setIsDown(!isDown)}
          className="tw-min-h-10 tw-rounded-lg tw-border tw-border-solid tw-border-white/15 tw-bg-transparent tw-px-3 tw-text-xs tw-font-semibold tw-text-iron-200 tw-transition-colors focus-visible:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-400 desktop-hover:hover:tw-border-white/30 desktop-hover:hover:tw-text-white motion-reduce:tw-transition-none"
        >
          {t(
            locale,
            isDown ? "home.footprint.fixAction" : "home.footprint.breakAction"
          )}
        </button>
      </div>
      <svg
        aria-hidden="true"
        viewBox={`-1 1 ${WORLD_COLUMNS + 3} ${WORLD_ROWS - 2}`}
        className="tw-block tw-w-full"
      >
        <path
          d={LAND}
          className="tw-stroke-iron-700"
          strokeWidth=".42"
          strokeLinecap="round"
        />
        {(mode === "cloud" ? SPOKES : MESH).map((link) => {
          const live = link.every(isUp);
          return (
            <path
              key={link.join("-")}
              d={curve(link)}
              fill="none"
              strokeWidth=".16"
              strokeDasharray={live ? undefined : ".5 .6"}
              className={clsx(
                "tw-transition-[stroke] tw-duration-300 motion-reduce:tw-transition-none",
                live ? "tw-stroke-primary-300/60" : "tw-stroke-red/50"
              )}
            />
          );
        })}
        {points.map(({ x, y }, index) => (
          <g key={`${x}-${y}`}>
            {isUp(index) && (
              <circle
                cx={x}
                cy={y}
                r="1.3"
                className="tw-fill-primary-300/20"
              />
            )}
            <circle
              cx={x}
              cy={y}
              r={mode === "cloud" && index === HUB ? 1.1 : 0.62}
              className={clsx(
                "tw-transition-[fill] tw-duration-300 motion-reduce:tw-transition-none",
                isUp(index) ? "tw-fill-primary-300" : "tw-fill-red"
              )}
            />
          </g>
        ))}
      </svg>
      <figcaption className="tw-flex tw-flex-wrap tw-items-baseline tw-justify-between tw-gap-x-4 tw-px-4 tw-pb-4">
        <span
          role="status"
          className={clsx(
            "tw-text-sm tw-font-semibold",
            failed ? "tw-text-red" : "tw-text-iron-100"
          )}
        >
          {status}
        </span>
        <span className="tw-text-xs tw-text-iron-500">
          {t(locale, "home.footprint.example")}
        </span>
      </figcaption>
    </figure>
  );
}
