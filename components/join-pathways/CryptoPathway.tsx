"use client";
import "@/i18n/namespaces/join-pathways";

import { useState, type ReactNode } from "react";

import AboutSubscriptionsProfileButton from "@/components/about/AboutSubscriptionsProfileButton";
import { PERSONA_ACCENT } from "@/components/home/pathways/PersonaArt";
import ButtonLink from "@/components/utils/button/ButtonLink";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { useNftPurchasingVisibility } from "@/hooks/useNftPurchasingVisibility";
import { selectCountKey } from "@/i18n/count-key";
import { formatInteger, formatNumber } from "@/i18n/format";
import { t } from "@/i18n/messages";
import {
  getDaysToName,
  getStackCost,
  MEME_STACKS,
  type MemeStack,
} from "@/lib/join-pathways/memeStacks";
import { PathwayShell } from "./PathwayShell";

/** Cards drawn in rows of ten, so 100 looks like 100. */
function StackArt({ count }: { readonly count: MemeStack }) {
  const columns = 10;
  const size = count === 100 ? 9 : count === 10 ? 13 : 44;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 110"
      className="tw-block tw-w-full"
    >
      {Array.from({ length: count }, (_, card) => {
        const perRow = count === 10 ? 5 : columns;
        const gap = size * 0.3;
        const height = size * 1.3;
        const rows = Math.ceil(count / perRow);
        const across = Math.min(count, perRow);
        const left = (160 - across * size - (across - 1) * gap) / 2;
        const rowGap = count === 100 ? -height + 10.2 : gap * 2;
        const top = (110 - rows * height - (rows - 1) * rowGap) / 2;
        return (
          <rect
            key={card}
            x={left + (card % perRow) * (size + gap)}
            y={top + Math.floor(card / perRow) * (height + rowGap)}
            width={size}
            height={height}
            rx={size * 0.12}
            fill={PERSONA_ACCENT.crypto}
            stroke="#0b0b0d"
            strokeWidth={count === 100 ? 1 : 0}
            opacity={1 - ((card * 7) % 10) / 22}
          />
        );
      })}
    </svg>
  );
}

function Step({
  number,
  title,
  children,
}: {
  readonly number: string;
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <li className="tw-grid tw-grid-cols-[36px_minmax(0,1fr)] tw-gap-x-4">
      <span
        aria-hidden="true"
        className="tw-flex tw-size-9 tw-items-center tw-justify-center tw-rounded-full tw-bg-iron-50 tw-text-sm tw-font-semibold tw-text-iron-950"
      >
        {number}
      </span>
      <div className="tw-min-w-0 tw-pt-1">
        <h2 className="tw-m-0 tw-text-xl tw-font-semibold tw-tracking-[-0.03em] tw-text-iron-50">
          {title}
        </h2>
        {children}
      </div>
    </li>
  );
}

const ARRIVES = {
  1: "pathways.crypto.arrives1",
  10: "pathways.crypto.arrives10",
  100: "pathways.crypto.arrives100",
} as const;

export function CryptoPathway() {
  const locale = useBrowserLocale();
  const { hideNftPurchasing } = useNftPurchasingVisibility();
  const [stack, setStack] = useState<MemeStack>(10);
  const facts = [
    {
      label: t(locale, "pathways.crypto.cost"),
      value: t(locale, "pathways.crypto.costValue", {
        amount: formatNumber(locale, getStackCost(stack), {
          maximumFractionDigits: 5,
        }),
      }),
    },
    {
      label: t(locale, "pathways.crypto.arrives"),
      value: t(locale, ARRIVES[stack]),
    },
    {
      label: t(locale, "pathways.crypto.name"),
      value: t(locale, "pathways.crypto.nameValue", {
        days: formatInteger(locale, getDaysToName(stack)),
      }),
    },
  ];

  return (
    <PathwayShell persona="crypto">
      <ol className="tw-m-0 tw-flex tw-list-none tw-flex-col tw-gap-8 tw-p-0">
        <Step
          number={formatInteger(locale, 1)}
          title={t(locale, "pathways.crypto.profileTitle")}
        >
          <div className="tw-mt-2 tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-4">
            <p className="tw-m-0 tw-text-base tw-text-iron-300">
              {t(locale, "pathways.crypto.profileBody")}
            </p>
            <ButtonLink href="/network/identity" size="lg">
              {t(locale, "pathways.crypto.profileAction")}
            </ButtonLink>
          </div>
        </Step>
        {hideNftPurchasing ? (
          <Step
            number={formatInteger(locale, 2)}
            title={t(locale, "pathways.crypto.waves")}
          >
            <ButtonLink
              href="/waves"
              size="lg"
              variant="secondary"
              className="tw-mt-3"
            >
              {t(locale, "pathways.crypto.wavesAction")}
            </ButtonLink>
          </Step>
        ) : (
          <>
            <Step
              number={formatInteger(locale, 2)}
              title={t(locale, "pathways.crypto.pickTitle")}
            >
              <fieldset className="tw-m-0 tw-mt-4 tw-grid tw-min-w-0 tw-grid-cols-3 tw-gap-2 tw-border-0 tw-p-0 md:tw-gap-4">
                <legend className="tw-sr-only">
                  {t(locale, "pathways.crypto.pickTitle")}
                </legend>
                {MEME_STACKS.map((count) => (
                  <label
                    key={count}
                    className="tw-relative tw-flex tw-cursor-pointer tw-flex-col tw-rounded-2xl tw-border-2 tw-border-solid tw-border-iron-800 tw-bg-iron-950 tw-p-2 tw-text-center tw-transition-colors has-[:checked]:tw-border-primary-300 has-[:focus-visible]:tw-ring-2 has-[:focus-visible]:tw-ring-primary-400 motion-reduce:tw-transition-none md:tw-p-4"
                  >
                    <input
                      type="radio"
                      name="stack"
                      value={count}
                      checked={stack === count}
                      onChange={() => setStack(count)}
                      className="tw-sr-only"
                    />
                    <StackArt count={count} />
                    <span className="tw-mt-2 tw-text-sm tw-font-semibold tw-text-iron-50 md:tw-text-lg">
                      {t(
                        locale,
                        selectCountKey(locale, count, {
                          one: "pathways.crypto.count.one",
                          few: "pathways.crypto.count.few",
                          other: "pathways.crypto.count.many",
                        }),
                        { count: formatInteger(locale, count) }
                      )}
                    </span>
                  </label>
                ))}
              </fieldset>
              <dl
                aria-live="polite"
                className="tw-m-0 tw-mt-4 tw-grid tw-grid-cols-3 tw-gap-2 md:tw-gap-4"
              >
                {facts.map(({ label, value }) => (
                  <div key={label} className="tw-min-w-0">
                    <dt className="tw-text-xs tw-font-normal tw-text-iron-400 md:tw-text-sm">
                      {label}
                    </dt>
                    <dd className="tw-m-0 tw-text-base tw-font-semibold tw-text-iron-50 md:tw-text-2xl md:tw-tracking-[-0.03em]">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="tw-mb-0 tw-mt-4 tw-text-sm tw-leading-6 tw-text-iron-400">
                {t(locale, "pathways.crypto.note")}
              </p>
            </Step>
            <Step
              number={formatInteger(locale, 3)}
              title={t(locale, "pathways.crypto.subscribeTitle")}
            >
              <div className="tw-mt-3">
                <AboutSubscriptionsProfileButton variant="white" />
              </div>
            </Step>
          </>
        )}
      </ol>
    </PathwayShell>
  );
}
