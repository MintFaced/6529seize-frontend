import "@/i18n/namespaces/join-pathways";
import type { Metadata } from "next";

import { CioPathway } from "@/components/join-pathways/CioPathway";
import { getAppMetadata } from "@/components/providers/metadata";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import { t } from "@/i18n/messages";

export function generateMetadata(): Metadata {
  return getAppMetadata(
    {
      title: t(DEFAULT_LOCALE, "pathways.cio.meta"),
      description: t(DEFAULT_LOCALE, "pathways.cio.metaDescription"),
    },
    { canonicalPath: "/join-6529/cio" }
  );
}

export default function CioPathwayPage() {
  return <CioPathway />;
}
