"use client";

import { CheckCircleIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";

import Button from "@/components/utils/button/Button";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t, tRich } from "@/i18n/messages";
import {
  requestGuidedOnboarding,
  type GuidedOnboardingRequest,
} from "@/lib/join-pathways/contact";

type FormState = "idle" | "invalid" | "sending" | "sent" | "failed";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function GuidedOnboardingForm({
  path,
  answers,
}: {
  readonly path: GuidedOnboardingRequest["path"];
  readonly answers?: string | undefined;
}) {
  const locale = useBrowserLocale();
  const id = useId();
  const [email, setEmail] = useState("");
  const [includeAnswers, setIncludeAnswers] = useState(false);
  const [state, setState] = useState<FormState>("idle");

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const address = email.trim();
    if (!EMAIL.test(address)) {
      setState("invalid");
      return;
    }
    setState("sending");
    try {
      await requestGuidedOnboarding({
        email: address,
        path,
        ...(includeAnswers && answers ? { answers } : {}),
      });
      setState("sent");
    } catch (error) {
      console.error("Failed to request guided onboarding", error);
      setState("failed");
    }
  };

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="tw-rounded-2xl tw-bg-iron-900/70 tw-p-5 md:tw-p-6"
    >
      <h2
        id={`${id}-title`}
        className="tw-m-0 tw-text-xl tw-font-semibold tw-tracking-[-0.03em] tw-text-iron-50"
      >
        {t(locale, "pathways.contact.title")}
      </h2>
      <p className="tw-mb-0 tw-mt-1 tw-text-sm tw-leading-6 tw-text-iron-300">
        {t(locale, "pathways.contact.body")}
      </p>
      {state === "sent" ? (
        <p
          role="status"
          className="tw-mb-0 tw-mt-5 tw-flex tw-items-center tw-gap-2 tw-text-base tw-font-semibold tw-text-green"
        >
          <CheckCircleIcon aria-hidden="true" className="tw-size-5" />
          {t(locale, "pathways.contact.sent")}
        </p>
      ) : (
        <form
          noValidate
          className="tw-mt-4"
          onSubmit={(event) => {
            void send(event);
          }}
        >
          <label
            htmlFor={`${id}-email`}
            className="tw-block tw-text-sm tw-font-medium tw-text-iron-200"
          >
            {t(locale, "pathways.contact.label")}
          </label>
          <div className="tw-mt-2 tw-flex tw-flex-wrap tw-gap-3">
            <input
              id={`${id}-email`}
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              aria-invalid={state === "invalid"}
              aria-describedby={`${id}-note`}
              onChange={(event) => {
                setEmail(event.target.value);
                if (state !== "sending") setState("idle");
              }}
              className="tw-h-12 tw-min-w-0 tw-flex-1 tw-basis-56 tw-rounded-lg tw-border tw-border-solid tw-border-iron-700 tw-bg-black tw-px-4 tw-text-base tw-text-iron-50 aria-[invalid=true]:tw-border-red focus:tw-border-primary-400 focus:tw-outline-none focus:tw-ring-1 focus:tw-ring-primary-400"
            />
            <Button
              type="submit"
              size="lg"
              loading={state === "sending"}
              disabled={state === "sending"}
              className="tw-min-h-12"
            >
              {t(
                locale,
                state === "sending"
                  ? "pathways.contact.sending"
                  : "pathways.contact.send"
              )}
            </Button>
          </div>
          {answers && (
            <label className="tw-mt-3 tw-flex tw-min-h-8 tw-w-fit tw-cursor-pointer tw-items-center tw-gap-2 tw-text-sm tw-text-iron-200">
              <input
                type="checkbox"
                checked={includeAnswers}
                onChange={(event) => setIncludeAnswers(event.target.checked)}
                className="tw-size-4 tw-accent-primary-400"
              />
              {t(locale, "pathways.contact.include")}
            </label>
          )}
          <p
            id={`${id}-note`}
            className="tw-mb-0 tw-mt-3 tw-text-xs tw-leading-5 tw-text-iron-400"
          >
            {t(locale, "pathways.contact.privacy")}
          </p>
          <p
            role="alert"
            className="tw-m-0 tw-text-sm tw-leading-6 tw-text-red"
          >
            {state === "invalid" && t(locale, "pathways.contact.invalid")}
            {state === "failed" &&
              tRich(locale, "pathways.contact.failed", {
                contact: (
                  <Link
                    key="contact"
                    href="/about/contact-us"
                    className="tw-text-red tw-underline"
                  >
                    {t(locale, "pathways.contact.contactLink")}
                  </Link>
                ),
              })}
          </p>
        </form>
      )}
    </section>
  );
}
