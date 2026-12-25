import "@/i18n/namespaces/join-pathways";
import type { Metadata } from "next";

import { ExecutivePathway } from "@/components/join-pathways/ExecutivePathway";
import { getAppMetadata } from "@/components/providers/metadata";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import { t } from "@/i18n/messages";

export function generateMetadata(): Metadata {
  return getAppMetadata(
    {
      title: t(DEFAULT_LOCALE, "pathways.executive.meta"),
      description: t(DEFAULT_LOCALE, "pathways.executive.metaDescription"),
    },
    { canonicalPath: "/join-6529/executive" }
  );
}

export default function ExecutivePathwayPage() {
  return <ExecutivePathway />;
}
