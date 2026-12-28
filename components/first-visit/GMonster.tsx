import Image from "next/image";
import type { ReactNode } from "react";
import clsx from "clsx";

const ARTWORK_ROUTE = "/the-memes/62";

/** GMonster with something to say, and the buttons that answer it. */
export default function GMonster({
  text,
  credit,
  progress,
  small = false,
  children,
}: {
  readonly text: string;
  /** Credits the artist wherever the character appears. */
  readonly credit: string;
  readonly progress?: string | undefined;
  readonly small?: boolean | undefined;
  readonly children: ReactNode;
}) {
  const caption = (
    <p className="tw-m-0 tw-text-meta tw-leading-5 tw-text-iron-400">
      {progress && <>{progress}. </>}
      <a
        href={ARTWORK_ROUTE}
        className="tw-text-iron-300 tw-underline tw-underline-offset-2 desktop-hover:hover:tw-text-iron-50"
      >
        {credit}
      </a>
    </p>
  );
  const picture = (
    <Image
      src="/gmonster.webp"
      alt=""
      width={616}
      height={686}
      className={clsx("tw-h-auto tw-flex-none", small ? "tw-w-20" : "tw-w-56")}
    />
  );
  const bubble = (
    <div
      className={clsx(
        "tw-min-w-0 tw-rounded-xl tw-bg-iron-50 tw-text-iron-950",
        small ? "tw-p-4" : "tw-max-w-md tw-p-5"
      )}
    >
      <p
        aria-live="polite"
        className={clsx(
          "tw-m-0 tw-text-pretty tw-font-medium",
          small ? "tw-text-base tw-leading-6" : "tw-text-xl tw-leading-8"
        )}
      >
        {text}
      </p>
      <div className="tw-mt-4 tw-flex tw-flex-wrap tw-items-center tw-gap-2">
        {children}
      </div>
    </div>
  );

  if (small) {
    return (
      <div className="tw-rounded-2xl tw-border tw-border-solid tw-border-iron-700 tw-bg-iron-950 tw-p-3 tw-shadow-2xl">
        {bubble}
        <div className="tw-mt-3 tw-flex tw-items-center tw-gap-3">
          {picture}
          {caption}
        </div>
      </div>
    );
  }
  return (
    <div className="tw-flex tw-flex-col tw-gap-5 sm:tw-flex-row-reverse sm:tw-items-center sm:tw-justify-end sm:tw-gap-8">
      {bubble}
      <div className="tw-flex tw-flex-none tw-flex-col tw-gap-2">
        {picture}
        {caption}
      </div>
    </div>
  );
}

const BASE =
  "tw-inline-flex tw-min-h-11 tw-items-center tw-rounded-lg tw-border-0 tw-px-4 tw-text-sm tw-font-semibold focus-visible:tw-outline focus-visible:tw-outline-2 focus-visible:tw-outline-offset-2 focus-visible:tw-outline-primary-600";
export const GMONSTER_BUTTON = `${BASE} tw-bg-iron-950 tw-text-iron-50 active:tw-bg-iron-800 desktop-hover:hover:tw-bg-iron-800`;
export const GMONSTER_QUIET_BUTTON = `${BASE} tw-bg-transparent tw-text-iron-700 active:tw-bg-iron-200 desktop-hover:hover:tw-bg-iron-200`;
