import { renderHook } from "@testing-library/react";

import { useJoin6529Journey } from "@/app/join/useJoin6529Journey";

const mockAuth = jest.fn();
const mockWallet = jest.fn();
const mockChainIdentityActive = jest.fn();

jest.mock("@/components/auth/Auth", () => ({ useAuth: () => mockAuth() }));
jest.mock("@/components/auth/SeizeConnectContext", () => ({
  useSeizeConnectContext: () => mockWallet(),
}));
jest.mock("@/app/join/useJoin6529Facts", () => ({
  useJoin6529Facts: () => ({ hasParticipated: false, hasCollected: false }),
}));
jest.mock("@/hooks/useIdentityMovePhase", () => ({
  useChainIdentityActive: () => mockChainIdentityActive(),
}));

const journey = ({
  address,
  connectedProfile = null,
  onChain,
}: {
  readonly address?: string;
  readonly connectedProfile?: { readonly handle: string } | null;
  readonly onChain: boolean;
}) => {
  mockAuth.mockReturnValue({
    connectedProfile,
    fetchingProfile: false,
    requestAuth: jest.fn(),
  });
  mockWallet.mockReturnValue({
    address,
    hasActiveWalletAddress: address !== undefined,
    hasValidWalletAuth: address !== undefined,
    seizeConnectFresh: jest.fn(),
  });
  mockChainIdentityActive.mockReturnValue(onChain);
  return renderHook(() => useJoin6529Journey("en-US")).result.current;
};

describe("where Join 6529 sends you to create an identity", () => {
  it("opens the 6529 Network page with no wallet, never the home page", () => {
    expect(journey({ onChain: true }).profileHref).toBe("/network/identity");
  });

  it("opens the 6529 Network page for a wallet with no profile", () => {
    const { primaryAction, profileHref } = journey({
      address: "0xABC",
      onChain: true,
    });
    expect(profileHref).toBe("/network/identity");
    expect(primaryAction).toMatchObject({ href: "/network/identity" });
  });

  it("keeps the wallet's own page until identities move", () => {
    expect(journey({ address: "0xABC", onChain: false }).profileHref).toBe(
      "/0xabc"
    );
  });

  it("opens your own profile once you have one", () => {
    expect(
      journey({
        address: "0xABC",
        connectedProfile: { handle: "prxt0" },
        onChain: true,
      }).profileHref
    ).toBe("/prxt0");
  });
});
