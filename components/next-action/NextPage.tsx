"use client";

import { isAuthResolving } from "@/components/auth/authResolution";
import { useAuth } from "@/components/auth/Auth";
import { useSeizeConnectContext } from "@/components/auth/SeizeConnectContext";
import ConnectWallet from "@/components/common/ConnectWallet";
import SpinnerLoader from "@/components/common/SpinnerLoader";
import UserSetUpProfileCta from "@/components/user/utils/set-up-profile/UserSetUpProfileCta";
import { useBrowserLocale } from "@/hooks/useBrowserLocale";
import { t } from "@/i18n/messages";
import NextView from "./NextView";

export default function NextPage() {
  const locale = useBrowserLocale();
  const { connectionState, hasValidWalletAuth } = useSeizeConnectContext();
  const { connectedProfile, fetchingProfile } = useAuth();

  if (isAuthResolving(connectionState, fetchingProfile)) {
    return (
      <div className="tailwind-scope tw-py-24 tw-text-center">
        <SpinnerLoader />
      </div>
    );
  }
  if (!hasValidWalletAuth) return <ConnectWallet />;
  if (!connectedProfile?.handle) {
    return (
      <ConnectWallet
        title={t(locale, "profileSetup.requiredTitle")}
        action={<UserSetUpProfileCta />}
      />
    );
  }
  return <NextView />;
}
