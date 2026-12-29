import NextPlacesMenu from "@/components/next-action/NextPlacesMenu";
import { render, screen } from "@testing-library/react";

let mockPathname = "/waves";
let mockQuery = "";
let mockIsApp = false;

jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(mockQuery),
}));
jest.mock("@/hooks/useDeviceInfo", () => ({
  __esModule: true,
  default: () => ({ isApp: mockIsApp }),
}));
jest.mock("@/contexts/SeizeSettingsContext", () => ({
  useSeizeSettings: () => ({
    seizeSettings: { announcements_wave_id: "news", memes_wave_id: "main" },
  }),
}));
jest.mock("@/hooks/useMemesWaveFooterStats", () => ({
  useMemesWaveFooterStats: () => ({
    isReady: true,
    uncastPower: 4200,
    votingLabel: "TDH",
  }),
}));

const current = () =>
  screen
    .getAllByRole("link")
    .filter((link) => link.getAttribute("aria-current") === "page")
    .map((link) => link.textContent);

describe("NextPlacesMenu", () => {
  beforeEach(() => {
    mockPathname = "/waves";
    mockQuery = "";
    mockIsApp = false;
  });

  it("keeps one order, from Next to everything else", () => {
    render(<NextPlacesMenu waiting={2} />);
    expect(
      screen.getAllByRole("link").map((link) => link.getAttribute("href"))
    ).toEqual([
      "/waves",
      "/waves/b38288e6-ca9d-45ce-8323-3dc5e094f04e",
      "/waves/e933d8d6-0c78-4e8f-aa12-f67d8c11b4dc",
      "/waves/news",
      "/waves/3c1072f4-4f74-4657-8ad2-c7acf3c9c36d",
      "/waves/main?tab=leaderboard",
      "/waves/main?tab=leaderboard&show=contributions",
      "/discover",
    ]);
    expect(current()).toEqual(["Next2"]);
    expect(screen.getByText("4,200 TDH to vote with")).toBeInTheDocument();
  });

  it("tells art and contributions apart, on a decision's page too", () => {
    mockPathname = "/waves/main/decisions/1";
    const { unmount } = render(<NextPlacesMenu />);
    expect(current()).toEqual(["Art offered to the NetworkVote"]);
    unmount();

    mockQuery = "show=contributions";
    render(<NextPlacesMenu />);
    expect(current()).toEqual(["Proposed contributions to dGDPVote"]);
  });

  it("links to /next in the app, where /waves is still the list", () => {
    mockIsApp = true;
    render(<NextPlacesMenu />);
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute(
      "href",
      "/next"
    );
    expect(current()).toEqual([]);
  });
});
