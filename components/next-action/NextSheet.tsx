"use client";

import type { ReactNode } from "react";

/** The open action: a heading, what it is about, then what to do. */
export default function NextSheet({
  title,
  detail,
  children,
}: {
  readonly title: string;
  readonly detail?: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <article className="tw-min-w-0 tw-rounded-xl tw-border tw-border-solid tw-border-iron-800 tw-bg-iron-950 tw-p-4 sm:tw-p-6">
      <header className="tw-mb-5">
        <h1 className="tw-m-0 tw-text-balance tw-break-words tw-text-2xl tw-font-semibold tw-leading-tight tw-tracking-title tw-text-iron-50 sm:tw-text-3xl">
          {title}
        </h1>
        {detail && (
          <div className="tw-mt-2 tw-text-sm tw-leading-5 tw-text-iron-400">
            {detail}
          </div>
        )}
      </header>
      {children}
    </article>
  );
}
