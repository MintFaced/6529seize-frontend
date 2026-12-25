import "@/i18n/namespaces/join-pathways";
import type { Metadata } from "next";

import { CryptoPathway } from "@/components/join-pathways/CryptoPathway";
import { getAppMetadata } from "@/components/providers/metadata";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import { t } from "@/i18n/messages";

export function generateMetadata(): Metadata {
  return getAppMetadata(
    {
      title: t(DEFAULT_LOCALE, "pathways.crypto.meta"),
      description: t(DEFAULT_LOCALE, "pathways.crypto.metaDescription"),
    },
    { canonicalPath: "/join-6529/crypto" }
  );
}

export default function CryptoPathwayPage() {
  return <CryptoPathway />;
}
