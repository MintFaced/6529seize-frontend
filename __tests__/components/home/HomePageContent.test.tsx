import { isDesktopApp } from "@/helpers/desktop-shell";
import { watchHomeIndicators } from "@/components/home/watchHomeIndicators";
import { useNowMintingStatus } from "@/hooks/useNowMintingStatus";
import { HeroHeader } from "@/components/home/hero";
import { LatestDropSection } from "@/components/home/now-minting";
import type { ReactNode } from "react";
import HomePageContent from "@/components/home/HomePageContent";
import { useSeizeConnectContext } from "@/components/auth/SeizeConnectContext";
import { render, screen } from "@testing-library/react";

jest.mock("@/helpers/desktop-shell", () => ({
  isDesktopApp: jest.fn(() => false),
}));

jest.mock("@/components/home/watchHomeIndicators", () => ({
  watchHomeIndicators: jest.fn(),
}));

jest.mock("@/hooks/useNowMintingStatus", () => ({
  useNowMintingStatus: jest.fn(() => ({
    nft: undefined,
    isStatusLoading: false,
  })),
}));

jest.mock("@/components/auth/SeizeConnectContext", () => ({
  useSeizeConnectContext: jest.fn(),
}));

jest.mock("@/components/home/useHomepageTracking", () => ({
  useHomepageTracking: () => ({
    rootRef: { current: null },
    onClickCapture: jest.fn(),
  }),
}));

jest.mock("@/components/home/hero", () => ({
  HeroHeader: jest.fn(({ children }: { children: ReactNode }) => (
    <div>Hero{children}</div>
  )),
}));

jest.mock("@/components/home/newcomer/HomeNewcomerIntro", () => ({
  __esModule: true,
  default: () => <div>Newcomer intro</div>,
}));

jest.mock("@/components/home/now-minting", () => ({
  LatestDropSection: jest.fn(() => <div>Latest drop</div>),
}));

jest.mock("@/components/home/HomePageTextSection", () => ({
  __esModule: true,
  default: () => <div>Home page text</div>,
}));

jest.mock("@/components/home/pathways/HomePathways", () => ({
  __esModule: true,
  default: () => <div>Paths</div>,
}));

const useSeizeConnectContextMock = jest.mocked(useSeizeConnectContext);

const CARD_SUMMARY = "Today's Meme Card";

describe("HomePageContent", () => {
  it.each([
    ["while authentication initializes", "initializing", false, false],
    ["while a wallet connects", "connecting", false, false],
    ["for an authenticated member", "connected", true, false],
    ["for a logged-out visitor", "disconnected", false, true],
    ["after a connection error", "error", false, true],
  ] as const)(
    "shows the paths to everyone, and newcomer actions only %s",
    (_description, connectionState, hasValidWalletAuth, expected) => {
      useSeizeConnectContextMock.mockReturnValue({
        connectionState,
        hasValidWalletAuth,
      } as ReturnType<typeof useSeizeConnectContext>);

      render(<HomePageContent initialDrop={null} />);

      const intro = screen.queryByText("Newcomer intro");
      if (expected) expect(intro).toBeInTheDocument();
      else expect(intro).not.toBeInTheDocument();
      expect(screen.getByText("Paths")).toBeInTheDocument();
      expect(screen.getByText("Latest drop")).toBeInTheDocument();
    }
  );

  it("folds today's card away for a visitor", () => {
    useSeizeConnectContextMock.mockReturnValue({
      connectionState: "disconnected",
      hasValidWalletAuth: false,
    } as ReturnType<typeof useSeizeConnectContext>);
    render(<HomePageContent initialDrop={null} />);

    const fold = screen.getByText(CARD_SUMMARY).closest("details");
    expect(fold).not.toHaveAttribute("open");
    expect(fold).toContainElement(screen.getByText("Latest drop"));
  });

  it("keeps today's card open under the hero for a member", () => {
    useSeizeConnectContextMock.mockReturnValue({
      connectionState: "connected",
      hasValidWalletAuth: true,
    } as ReturnType<typeof useSeizeConnectContext>);
    render(<HomePageContent initialDrop={null} />);

    expect(screen.getByText("Latest drop").previousElementSibling).toBe(
      screen.getByText("Hero")
    );
    expect(screen.queryByText(CARD_SUMMARY)).not.toBeInTheDocument();
  });
});

it("fetches mint status once for Latest Drop without coupling the static hero", () => {
  jest.clearAllMocks();
  useSeizeConnectContextMock.mockReturnValue({
    connectionState: "disconnected",
    hasValidWalletAuth: false,
  } as ReturnType<typeof useSeizeConnectContext>);
  render(<HomePageContent initialDrop={null} />);
  expect(useNowMintingStatus).toHaveBeenCalledTimes(1);
  const status = jest.mocked(useNowMintingStatus).mock.results[0]?.value;
  expect(jest.mocked(HeroHeader).mock.calls[0]?.[0]).not.toHaveProperty(
    "mintStatus"
  );
  expect(jest.mocked(LatestDropSection).mock.calls[0]?.[0].mintStatus).toBe(
    status
  );
});

it.each([true, false])(
  "owns the Home indicator watcher only in Desktop (desktop=%s)",
  (desktop) => {
    const stop = jest.fn();
    const watch = jest.mocked(watchHomeIndicators);
    watch.mockClear();
    watch.mockReturnValue(stop);
    jest.mocked(isDesktopApp).mockReturnValue(desktop);
    useSeizeConnectContextMock.mockReturnValue({
      connectionState: "disconnected",
      hasValidWalletAuth: false,
    } as ReturnType<typeof useSeizeConnectContext>);
    try {
      const { container, unmount } = render(
        <HomePageContent initialDrop={null} />
      );
      expect(watch).toHaveBeenCalledTimes(desktop ? 1 : 0);
      if (desktop) {
        expect(watch).toHaveBeenCalledWith(container.firstElementChild);
      }
      expect(stop).not.toHaveBeenCalled();
      unmount();
      expect(stop).toHaveBeenCalledTimes(desktop ? 1 : 0);
    } finally {
      jest.mocked(isDesktopApp).mockReturnValue(false);
      watch.mockReset();
    }
  }
);
