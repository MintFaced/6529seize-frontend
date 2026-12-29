import NextPage from "@/components/next-action/NextPage";
import { getAppMetadata } from "@/components/providers/metadata";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import { t } from "@/i18n/messages";
import "@/i18n/namespaces/next-action";
import type { Metadata } from "next";

// Personal to the signed-in reader, so it renders per request.
export const dynamic = "force-dynamic";

export default function NextRoute() {
  return <NextPage />;
}

export function generateMetadata(): Metadata {
  return getAppMetadata(
    {
      title: t(DEFAULT_LOCALE, "nextAction.title"),
      description: t(DEFAULT_LOCALE, "nextAction.description"),
    },
    { robots: { index: false, follow: true } }
  );
}
