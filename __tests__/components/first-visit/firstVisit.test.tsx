import FirstVisitCard from "@/components/first-visit/FirstVisitCard";
import FirstVisitStopCard from "@/components/first-visit/FirstVisitStopCard";
import {
  setFirstVisitStep,
  useFirstVisitStep,
} from "@/components/first-visit/useFirstVisit";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockPush = jest.fn();
let mockPathname = "/next";
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockPathname,
}));
jest.mock("@/components/next-action/useNextPlaces", () => ({
  NEXT_ROUTE: "/next",
  useNextPlaces: () => [
    { id: "people", href: "/waves/bar" },
    { id: "art", href: "/waves/main?tab=leaderboard" },
    { id: "updates", href: "/waves/news" },
  ],
}));

function Step() {
  return <output>{useFirstVisitStep()}</output>;
}

describe("first visit", () => {
  beforeEach(() => {
    localStorage.clear();
    setFirstVisitStep("new");
    mockPush.mockClear();
    mockPathname = "/next";
  });

  it("starts at the first stop", async () => {
    render(
      <>
        <Step />
        <FirstVisitCard step="new" />
      </>
    );
    await userEvent.click(screen.getByRole("button", { name: "Show me" }));
    expect(mockPush).toHaveBeenCalledWith("/waves/bar");
    expect(screen.getByRole("status")).toHaveTextContent("people");
  });

  it("can be skipped, and remembers that", async () => {
    render(
      <>
        <Step />
        <FirstVisitCard step="new" />
      </>
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Skip the tour" })
    );
    expect(screen.getByRole("status")).toHaveTextContent("done");
    expect(localStorage.getItem("6529-first-visit")).toBe("done");
  });

  it("shows only at the current stop, on its sub-pages too", () => {
    mockPathname = "/waves/other";
    const { rerender } = render(<FirstVisitStopCard stop="art" />);
    expect(screen.queryByRole("complementary")).toBeNull();
    mockPathname = "/waves/main/decisions/1";
    rerender(<FirstVisitStopCard stop="art" />);
    expect(screen.getByRole("complementary")).toHaveTextContent("2 of 3");
  });

  it("goes back to Next after the last stop", async () => {
    mockPathname = "/waves/news";
    render(
      <>
        <Step />
        <FirstVisitStopCard stop="updates" />
      </>
    );
    await userEvent.click(screen.getByRole("button", { name: "Finish" }));
    expect(mockPush).toHaveBeenCalledWith("/next");
    expect(screen.getByRole("status")).toHaveTextContent("end");
  });

  it("credits the artist", () => {
    render(<FirstVisitCard step="end" />);
    expect(
      screen.getByRole("link", { name: /The Memes #62, by Marco Mori/ })
    ).toHaveAttribute("href", "/the-memes/62");
  });

  it("keeps going when storage is blocked", async () => {
    const setItem = jest
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("blocked");
      });
    const getItem = jest
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("blocked");
      });
    render(
      <>
        <Step />
        <FirstVisitCard step="new" />
      </>
    );
    await userEvent.click(screen.getByRole("button", { name: "Show me" }));
    expect(screen.getByRole("status")).toHaveTextContent("people");
    setItem.mockRestore();
    getItem.mockRestore();
  });
});
