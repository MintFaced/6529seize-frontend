import { act, renderHook } from "@testing-library/react";
import { useSearchParams } from "next/navigation";
import { useMainStageView } from "@/hooks/useMainStageView";

jest.mock("next/navigation", () => ({ useSearchParams: jest.fn() }));

const visit = (search: string) => {
  globalThis.history.replaceState(null, "", `/waves/main-stage${search}`);
  jest
    .mocked(useSearchParams)
    .mockImplementation(
      () =>
        new URLSearchParams(globalThis.location.search) as ReturnType<
          typeof useSearchParams
        >
    );
};

describe("useMainStageView", () => {
  it("opens proposed contributions from a link and only on Main Stage", () => {
    visit("?tab=leaderboard&show=contributions");
    expect(
      renderHook(() => useMainStageView(true)).result.current.contributionsOnly
    ).toBe(true);
    expect(
      renderHook(() => useMainStageView(false)).result.current.contributionsOnly
    ).toBe(false);
  });

  it("shows art for a missing or unknown value", () => {
    visit("?show=other");
    expect(
      renderHook(() => useMainStageView(true)).result.current.contributionsOnly
    ).toBe(false);
  });

  it("keeps the other parameters when the place changes", () => {
    visit("?tab=leaderboard");
    const { result } = renderHook(() => useMainStageView(true));
    act(() => result.current.setContributionsOnly(true));
    expect(globalThis.location.search).toBe(
      "?tab=leaderboard&show=contributions"
    );
    act(() => result.current.setContributionsOnly(false));
    expect(globalThis.location.search).toBe("?tab=leaderboard");
  });
});
