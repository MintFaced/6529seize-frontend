// The guide's start page, drawn: how weight works, how much time each setup
// takes, one day of a validator, and what a validator needs. The words are in
// lib/validator-page/content/guideStart.ts.

import Link from "next/link";
import type { ReactNode } from "react";

import { ABOUT_CARD_CLASS_NAME } from "@/components/about/AboutLayout";
import {
  VALIDATOR_DAY,
  VALIDATOR_NEEDS,
  VALIDATOR_TIERS,
  VALIDATOR_WEIGHT,
  type ValidatorTier,
} from "@/lib/validator-page/content/guideStart";
import type { ValidatorPathFact } from "@/lib/validator-page/content/guidePageTypes";

import { GuideCaption, GuideText } from "./ValidatorGuideText";
import { SECTION_HEADING } from "./validatorStyles";

const LONGEST_TIER_MINUTES = Math.max(
  ...VALIDATOR_TIERS.map((tier) => tier.minutes)
);
const DAY_MINUTES = 24 * 60;
const FIGURE_LABEL =
  "tw-m-0 tw-text-xs tw-font-semibold tw-uppercase tw-tracking-wide tw-text-iron-400";

const percent = (part: number, whole: number) =>
  `${Math.round((part / whole) * 1000) / 10}%`;

function WeightTerm({
  children,
  text,
}: {
  readonly children: ReactNode;
  readonly text: string;
}) {
  return (
    <div className="tw-flex tw-min-w-0 tw-flex-1 tw-flex-col tw-items-center tw-gap-2 tw-text-center">
      <span className="tw-flex tw-h-14 tw-items-end tw-justify-center">
        {children}
      </span>
      <span className="tw-text-sm tw-font-medium tw-leading-5 tw-text-iron-100">
        <GuideText text={text} />
      </span>
    </div>
  );
}

function Operator({ children }: { readonly children: string }) {
  return (
    <span
      aria-hidden="true"
      className="tw-flex-none tw-pb-7 tw-text-2xl tw-font-light tw-text-iron-500"
    >
      {children}
    </span>
  );
}

/** Cards held, times days held, is TDH: the weight of a validator's signature. */
export function ValidatorWeightFigure() {
  return (
    <figure
      className={`${ABOUT_CARD_CLASS_NAME} tw-m-0 tw-mt-8 tw-p-5 sm:tw-p-6`}
    >
      <figcaption className="tw-sr-only">
        <GuideCaption captionKey="diagram" />
      </figcaption>
      <div className="tw-flex tw-items-end tw-justify-between tw-gap-2 sm:tw-justify-center sm:tw-gap-8">
        <WeightTerm text={VALIDATOR_WEIGHT.cards}>
          <svg aria-hidden="true" width="58" height="56" viewBox="0 0 58 56">
            {[0, 1, 2].map((card) => (
              <rect
                key={card}
                x={4 + card * 10}
                y={12 - card * 4}
                width="28"
                height="38"
                rx="3"
                className="tw-fill-iron-900 tw-stroke-primary-300"
                strokeWidth="1.75"
              />
            ))}
            <path
              d="m28 32 7-8 5 5 4-4 4 5"
              fill="none"
              className="tw-stroke-primary-300"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </WeightTerm>
        <Operator>×</Operator>
        <WeightTerm text={VALIDATOR_WEIGHT.days}>
          <svg aria-hidden="true" width="58" height="56" viewBox="0 0 58 56">
            {Array.from({ length: 15 }, (_, day) => (
              <rect
                key={day}
                x={2 + (day % 5) * 11}
                y={20 + Math.floor(day / 5) * 11}
                width="8"
                height="8"
                rx="1.5"
                className={
                  day < 11 ? "tw-fill-primary-300" : "tw-fill-iron-700"
                }
              />
            ))}
          </svg>
        </WeightTerm>
        <Operator>=</Operator>
        <WeightTerm text={VALIDATOR_WEIGHT.weight}>
          <svg aria-hidden="true" width="72" height="56" viewBox="0 0 72 56">
            {[10, 17, 25, 34, 44, 54].map((height, bar) => (
              <rect
                key={height}
                x={bar * 12}
                y={56 - height}
                width="8"
                height={height}
                rx="1.5"
                className="tw-fill-primary-300"
              />
            ))}
          </svg>
        </WeightTerm>
      </div>
      <p className="tw-mb-0 tw-mt-5 tw-text-center tw-text-sm tw-leading-6 tw-text-iron-300">
        <GuideText text={VALIDATOR_WEIGHT.note} />
      </p>
    </figure>
  );
}

function TierCard({ tier }: { readonly tier: ValidatorTier }) {
  return (
    <li
      className={`${ABOUT_CARD_CLASS_NAME} tw-flex tw-min-w-0 tw-flex-col tw-gap-4 tw-p-5`}
    >
      <div>
        <p className="tw-m-0 tw-text-3xl tw-font-semibold tw-leading-9 tw-tracking-tight tw-text-iron-50">
          <GuideText text={tier.time} />
        </p>
        <div
          aria-hidden="true"
          className="tw-mt-3 tw-h-2 tw-overflow-hidden tw-rounded-full tw-bg-iron-800"
        >
          <div
            className="tw-h-full tw-rounded-full tw-bg-primary-300"
            style={{ width: percent(tier.minutes, LONGEST_TIER_MINUTES) }}
          />
        </div>
      </div>
      <h3 className="tw-m-0 tw-text-lg tw-font-semibold tw-leading-7 tw-text-iron-50">
        <GuideText text={tier.title} />
      </h3>
      <ul className="tw-m-0 tw-flex tw-list-none tw-flex-col tw-gap-2 tw-p-0 tw-text-sm tw-leading-6 tw-text-iron-200">
        {tier.adds && (
          <li className="tw-text-iron-400">
            <GuideText text={tier.adds} />
          </li>
        )}
        {tier.steps.map((step) => (
          <li key={step} className="tw-flex tw-gap-2.5">
            <span
              aria-hidden="true"
              className="tw-mt-2 tw-size-2 tw-flex-none tw-rounded-full tw-bg-primary-300"
            />
            <span className="tw-min-w-0">
              <GuideText text={step} />
            </span>
          </li>
        ))}
      </ul>
      <Link
        href={tier.href}
        className="hover:tw-text-primary-200 tw-mt-auto tw-inline-flex tw-min-h-11 tw-items-center tw-text-sm tw-font-semibold tw-text-primary-300 tw-no-underline focus:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-300"
      >
        <GuideText text={tier.action} />
      </Link>
    </li>
  );
}

/** Three setups by the time they take, each adding to the one before. */
export function ValidatorTiers() {
  return (
    <section aria-labelledby="pick-your-time" className="tw-mb-12">
      <h2 id="pick-your-time" className={SECTION_HEADING}>
        <GuideText text="Pick your time" />
      </h2>
      <ol className="tw-m-0 tw-mt-5 tw-grid tw-list-none tw-gap-4 tw-p-0 md:tw-grid-cols-3">
        {VALIDATOR_TIERS.map((tier) => (
          <TierCard key={tier.title} tier={tier} />
        ))}
      </ol>
    </section>
  );
}

function DayBand({
  from,
  to,
  label,
  time,
  className,
}: {
  readonly from: number;
  readonly to: number;
  readonly label: string;
  readonly time: string;
  readonly className: string;
}) {
  return (
    <div>
      <div className="tw-flex tw-flex-wrap tw-justify-between tw-gap-x-4 tw-text-sm tw-leading-6">
        <span className="tw-font-medium tw-text-iron-100">
          <GuideText text={label} />
        </span>
        <span className="tw-text-iron-400">
          <GuideText text={time} />
        </span>
      </div>
      <div
        aria-hidden="true"
        dir="ltr"
        className="tw-relative tw-mt-1.5 tw-h-3 tw-overflow-hidden tw-rounded-full tw-bg-iron-800"
      >
        <div
          className={`tw-absolute tw-inset-y-0 tw-rounded-full ${className}`}
          style={{
            left: percent(from, DAY_MINUTES),
            width: percent(to - from, DAY_MINUTES),
          }}
        />
      </div>
    </div>
  );
}

/** A validator's day in UTC, and the share of TDH that settles it. */
export function ValidatorDayFigure() {
  return (
    <section aria-labelledby="one-day" className="tw-mb-12">
      <h2 id="one-day" className={SECTION_HEADING}>
        <GuideText text="One day, by itself" />
      </h2>
      <div
        className={`${ABOUT_CARD_CLASS_NAME} tw-mt-5 tw-space-y-5 tw-p-5 sm:tw-p-6`}
      >
        <DayBand
          from={VALIDATOR_DAY.sign.from}
          to={VALIDATOR_DAY.sign.to}
          label={VALIDATOR_DAY.sign.label}
          time={VALIDATOR_DAY.sign.time}
          className="tw-bg-primary-300"
        />
        <DayBand
          from={0}
          to={DAY_MINUTES}
          label={VALIDATOR_DAY.vote.label}
          time={VALIDATOR_DAY.vote.time}
          className="tw-bg-iron-400"
        />
        <div>
          <div className="tw-flex tw-flex-wrap tw-justify-between tw-gap-x-4 tw-text-sm tw-leading-6">
            <span className="tw-font-medium tw-text-iron-100">
              <GuideText text={VALIDATOR_DAY.agree.label} />
            </span>
            <span className="tw-text-iron-400">
              <GuideText text={VALIDATOR_DAY.agree.time} />
            </span>
          </div>
          <div
            aria-hidden="true"
            dir="ltr"
            className="tw-relative tw-mt-1.5 tw-h-3 tw-rounded-full tw-bg-iron-800"
          >
            <div
              className="tw-absolute tw-inset-y-0 tw-left-0 tw-rounded-s-full tw-bg-primary-300"
              style={{ width: percent(2, 3) }}
            />
            <div
              className="tw-absolute -tw-inset-y-1.5 tw-w-0.5 tw-bg-iron-50"
              style={{ left: percent(2, 3) }}
            />
          </div>
        </div>
        <p className="tw-m-0 tw-text-sm tw-leading-6 tw-text-iron-300">
          <GuideText text={VALIDATOR_DAY.first} />
        </p>
      </div>
    </section>
  );
}

/** What a validator needs, as four figures. */
export function ValidatorNeeds() {
  return (
    <section aria-labelledby="what-you-need" className="tw-mb-12">
      <h2 id="what-you-need" className={SECTION_HEADING}>
        <GuideText text="What you need" />
      </h2>
      <ul className="tw-m-0 tw-mt-5 tw-grid tw-list-none tw-grid-cols-2 tw-gap-4 tw-p-0 md:tw-grid-cols-4">
        {VALIDATOR_NEEDS.map((need) => (
          <li key={need.figure} className="tw-flex tw-min-w-0">
            <Link
              href={need.href}
              className={`${ABOUT_CARD_CLASS_NAME} tw-block tw-w-full tw-min-w-0 tw-break-words tw-p-4 tw-no-underline tw-transition hover:tw-border-primary-400/60 focus:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-300`}
            >
              <span className="tw-block tw-text-2xl tw-font-semibold tw-leading-8 tw-tracking-tight tw-text-iron-50">
                <GuideText text={need.figure} />
              </span>
              <span className="tw-mt-1 tw-block tw-text-sm tw-leading-5 tw-text-iron-300">
                <GuideText text={need.text} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One fact of a path; a figure also gets a bar against the largest path. */
export function PathFact({ fact }: { readonly fact: ValidatorPathFact }) {
  return (
    <div>
      <dt className={FIGURE_LABEL}>
        <GuideText text={fact.label} />
      </dt>
      <dd className="tw-m-0 tw-mt-1">
        <span className="tw-text-sm tw-font-medium tw-leading-6 tw-text-iron-100">
          <GuideText text={fact.value} />
        </span>
        {fact.share !== undefined && (
          <span
            aria-hidden="true"
            className="tw-mt-1 tw-block tw-h-1.5 tw-overflow-hidden tw-rounded-full tw-bg-iron-800"
          >
            <span
              className="tw-block tw-h-full tw-rounded-full tw-bg-primary-300"
              style={{ width: percent(fact.share, 1) }}
            />
          </span>
        )}
      </dd>
    </div>
  );
}
