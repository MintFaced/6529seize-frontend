"use client";
import "@/i18n/namespaces/join-pathways";

import {
  ArchiveBoxIcon,
  BoltIcon,
  BuildingOffice2Icon,
  CheckIcon,
  CloudIcon,
  CpuChipIcon,
  CreditCardIcon,
  IdentificationIcon,
  PencilSquareIcon,
  ServerStackIcon,
  Squares2X2Icon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type SVGProps,
} from "react";

import Button from "@/components/utils/button/Button";
import ButtonLink from "@/components/utils/button/ButtonLink";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { formatInteger } from "@/i18n/format";
import { t, type MessageKey } from "@/i18n/messages";
import {
  CIO_CHOICES,
  CIO_PROCESSES,
  CIO_VERDICTS,
  getCioMap,
  type CioAnswers,
  type CioProcess,
  type CioQuestion,
  type CioVerdict,
} from "@/lib/join-pathways/cioMap";
import { GuidedOnboardingForm } from "./GuidedOnboardingForm";
import { PathwayShell, StepProgress, TestingNotice } from "./PathwayShell";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const QUESTIONS = [
  "hosting",
  "regions",
  "failover",
  "sensitivity",
  "keys",
  "processes",
] as const;

const HOSTING_ICONS: Readonly<Record<string, Icon>> = {
  one: CloudIcon,
  many: ServerStackIcon,
  own: BuildingOffice2Icon,
  saas: Squares2X2Icon,
};

const PROCESS_ICONS: Readonly<Record<CioProcess, Icon>> = {
  identity: IdentificationIcon,
  approvals: PencilSquareIcon,
  records: ArchiveBoxIcon,
  agents: CpuChipIcon,
  payments: CreditCardIcon,
  customers: UsersIcon,
  realtime: BoltIcon,
};

const VERDICT_CLASS: Readonly<Record<CioVerdict, string>> = {
  pilot: "tw-bg-primary-300 tw-text-iron-950",
  later: "tw-bg-iron-700 tw-text-iron-50",
  keep: "tw-bg-iron-900 tw-text-iron-300",
};

const CHOICE_CLASS =
  "tw-relative tw-flex tw-min-h-14 tw-w-full tw-items-center tw-gap-3 tw-rounded-xl tw-border-2 tw-border-solid tw-border-iron-800 tw-bg-iron-950 tw-px-4 tw-py-3 tw-text-start tw-text-base tw-font-medium tw-text-iron-100 tw-transition-colors focus-visible:tw-outline-none focus-visible:tw-ring-2 focus-visible:tw-ring-primary-400 aria-pressed:tw-border-primary-300 aria-pressed:tw-bg-primary-300/10 motion-reduce:tw-transition-none desktop-hover:hover:tw-border-iron-600 desktop-hover:aria-pressed:hover:tw-border-primary-300";

const choiceKey = (question: CioQuestion, choice: string) =>
  `pathways.cio.${question}.${choice}` as MessageKey;

export function CioPathway() {
  const locale = useBrowserLocale();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<CioAnswers>({ processes: [] });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMoved = useRef(false);
  const question = QUESTIONS[step];

  // Each step replaces the last, so the new question takes the focus.
  useEffect(() => {
    if (hasMoved.current) headingRef.current?.focus();
  }, [step]);
  const goTo = (next: number) => {
    hasMoved.current = true;
    setStep(next);
  };

  if (!question) {
    return (
      <PathwayShell persona="cio">
        <CioResult
          answers={answers}
          headingRef={headingRef}
          onRestart={() => {
            setAnswers({ processes: [] });
            goTo(0);
          }}
        />
      </PathwayShell>
    );
  }

  const isLast = question === "processes";
  return (
    <PathwayShell persona="cio">
      <div className="tw-flex tw-items-center tw-gap-4">
        <StepProgress current={step} total={QUESTIONS.length} />
        <span className="tw-text-sm tw-tabular-nums tw-text-iron-400">
          {t(locale, "pathways.step", {
            current: formatInteger(locale, step + 1),
            total: formatInteger(locale, QUESTIONS.length),
          })}
        </span>
      </div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="tw-mb-0 tw-mt-6 tw-text-2xl tw-font-semibold tw-tracking-[-0.03em] tw-text-iron-50 focus:tw-outline-none md:tw-text-3xl"
      >
        {t(locale, `pathways.cio.${question}.q`)}
      </h2>
      {isLast && (
        <p className="tw-mb-0 tw-mt-1 tw-text-sm tw-text-iron-400">
          {t(locale, "pathways.cio.processes.hint")}
        </p>
      )}
      <div
        role="group"
        aria-label={t(locale, `pathways.cio.${question}.q`)}
        className="tw-mt-5 tw-grid tw-gap-3 sm:tw-grid-cols-2"
      >
        {question === "processes"
          ? CIO_PROCESSES.map((process) => {
              const isChosen = answers.processes.includes(process);
              const ProcessIcon = PROCESS_ICONS[process];
              return (
                <button
                  key={process}
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() =>
                    setAnswers({
                      ...answers,
                      processes: isChosen
                        ? answers.processes.filter((one) => one !== process)
                        : [...answers.processes, process],
                    })
                  }
                  className={CHOICE_CLASS}
                >
                  <ProcessIcon
                    aria-hidden="true"
                    className="tw-size-6 tw-shrink-0 tw-text-primary-300"
                  />
                  <span className="tw-min-w-0 tw-flex-1">
                    {t(locale, `pathways.cio.process.${process}`)}
                  </span>
                  {isChosen && (
                    <CheckIcon
                      aria-hidden="true"
                      className="tw-size-5 tw-shrink-0 tw-text-primary-300"
                    />
                  )}
                </button>
              );
            })
          : CIO_CHOICES[question].map((choice) => {
              const ChoiceIcon =
                question === "hosting" ? HOSTING_ICONS[choice] : undefined;
              return (
                <button
                  key={choice}
                  type="button"
                  aria-pressed={answers[question] === choice}
                  onClick={() => {
                    setAnswers({ ...answers, [question]: choice });
                    goTo(step + 1);
                  }}
                  className={CHOICE_CLASS}
                >
                  {ChoiceIcon && (
                    <ChoiceIcon
                      aria-hidden="true"
                      className="tw-size-6 tw-shrink-0 tw-text-primary-300"
                    />
                  )}
                  {t(locale, choiceKey(question, choice))}
                </button>
              );
            })}
      </div>
      <div className="tw-mt-6 tw-flex tw-min-h-12 tw-items-center tw-gap-3">
        {step > 0 && (
          <Button variant="secondary" size="lg" onClick={() => goTo(step - 1)}>
            {t(locale, "pathways.previous")}
          </Button>
        )}
        {isLast && (
          <Button
            size="lg"
            disabled={answers.processes.length === 0}
            onClick={() => goTo(step + 1)}
          >
            {t(locale, "pathways.cio.showMap")}
          </Button>
        )}
      </div>
    </PathwayShell>
  );
}

function CioResult({
  answers,
  headingRef,
  onRestart,
}: {
  readonly answers: CioAnswers;
  readonly headingRef: React.RefObject<HTMLHeadingElement | null>;
  readonly onRestart: () => void;
}) {
  const locale = useBrowserLocale();
  const [isCopied, setIsCopied] = useState(false);
  const { processes, gaps } = getCioMap(answers);
  const questions = Object.keys(CIO_CHOICES) as CioQuestion[];
  const summary = [
    ...questions.flatMap((question) => {
      const choice = answers[question];
      return choice
        ? [
            `${t(locale, `pathways.cio.${question}.q`)} ${t(locale, choiceKey(question, choice))}`,
          ]
        : [];
    }),
    ...CIO_VERDICTS.filter((verdict) => processes[verdict].length > 0).map(
      (verdict) =>
        `${t(locale, `pathways.cio.verdict.${verdict}`)}: ${processes[verdict]
          .map((process) => t(locale, `pathways.cio.process.${process}`))
          .join("; ")}`
    ),
  ].join("\n");

  return (
    <>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="tw-m-0 tw-text-2xl tw-font-semibold tw-tracking-[-0.03em] tw-text-iron-50 focus:tw-outline-none md:tw-text-3xl"
      >
        {t(locale, "pathways.cio.resultTitle")}
      </h2>
      <p className="tw-mb-5 tw-mt-1 tw-text-sm tw-text-iron-400">
        {t(locale, "pathways.cio.resultLede")}
      </p>
      <div className="tw-grid tw-gap-3 md:tw-grid-cols-3 md:tw-gap-4">
        {CIO_VERDICTS.map((verdict) => (
          <section
            key={verdict}
            className={`tw-rounded-2xl tw-p-5 ${VERDICT_CLASS[verdict]}`}
          >
            <h3 className="tw-m-0 tw-text-lg tw-font-semibold tw-tracking-[-0.02em]">
              {t(locale, `pathways.cio.verdict.${verdict}`)}
            </h3>
            {processes[verdict].length === 0 && (
              <p className="tw-mb-0 tw-mt-2 tw-text-sm">
                {t(locale, "pathways.cio.verdict.empty")}
              </p>
            )}
            <ul className="tw-m-0 tw-mt-4 tw-flex tw-list-none tw-flex-col tw-gap-4 tw-p-0">
              {processes[verdict].map((process) => {
                const ProcessIcon = PROCESS_ICONS[process];
                return (
                  <li key={process} className="tw-flex tw-gap-3">
                    <ProcessIcon
                      aria-hidden="true"
                      className="tw-mt-0.5 tw-size-5 tw-shrink-0"
                    />
                    <span className="tw-min-w-0">
                      <span className="tw-block tw-text-base tw-font-semibold tw-leading-6">
                        {t(locale, `pathways.cio.process.${process}`)}
                      </span>
                      <span className="tw-mt-0.5 tw-block tw-text-sm tw-leading-5">
                        {t(locale, `pathways.cio.reason.${process}`)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {gaps.length > 0 && (
        <section className="tw-mt-6">
          <h3 className="tw-m-0 tw-text-lg tw-font-semibold tw-text-iron-50">
            {t(locale, "pathways.cio.sort")}
          </h3>
          <ul className="tw-mb-0 tw-mt-2 tw-space-y-1.5 tw-ps-5 tw-text-base tw-leading-6 tw-text-iron-300">
            {gaps.map((gap) => (
              <li key={gap}>{t(locale, `pathways.cio.gap.${gap}`)}</li>
            ))}
          </ul>
        </section>
      )}
      <div className="tw-mt-6">
        <TestingNotice />
      </div>
      <div className="tw-mt-5 tw-flex tw-flex-wrap tw-gap-3">
        <Button
          size="lg"
          variant="secondary"
          onClick={() => {
            navigator.clipboard.writeText(summary).then(
              () => setIsCopied(true),
              (error: unknown) => console.error("Failed to copy the map", error)
            );
          }}
        >
          <span aria-live="polite">
            {t(locale, isCopied ? "pathways.cio.copied" : "pathways.cio.copy")}
          </span>
        </Button>
        <ButtonLink size="lg" variant="secondary" href="/validator/guide">
          {t(locale, "pathways.cio.validator")}
        </ButtonLink>
        <Button size="lg" variant="ghost" onClick={onRestart}>
          {t(locale, "pathways.cio.again")}
        </Button>
      </div>
      <div className="tw-mt-8">
        <GuidedOnboardingForm path="cio" answers={summary} />
      </div>
    </>
  );
}
