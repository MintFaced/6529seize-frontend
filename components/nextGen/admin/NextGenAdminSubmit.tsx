"use client";

import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";
import { printAdminErrors } from "./NextGenAdminErrors";
import { Button } from "./NextGenAdminShared";

/** The validation errors and Submit button that end most NextGen admin forms. */
export function NextGenAdminSubmit(
  props: Readonly<{
    errors: string[];
    loading: boolean;
    submitting: boolean;
    onSubmit: () => void;
  }>
) {
  const locale = useBrowserLocale();

  return (
    <>
      {!props.loading &&
        props.errors.length > 0 &&
        printAdminErrors(props.errors)}
      <Button
        className="tw-mb-4 tw-mt-4 tw-rounded-none tw-border-0 tw-px-5 tw-py-1.5 tw-font-bold disabled:tw-cursor-not-allowed disabled:tw-opacity-60"
        disabled={props.submitting || props.loading}
        onClick={props.onSubmit}
      >
        {t(locale, "common.submit")}
      </Button>
    </>
  );
}
