import NextView from "@/components/next-action/NextView";
import type { NextAction } from "@/components/next-action/nextAction.types";
import { ReactQueryWrapperContext } from "@/components/react-query-wrapper/ReactQueryWrapper";
import { commonApiPostWithoutBodyAndResponse } from "@/services/api/common-api";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";

const mockSetToast = jest.fn();
const mockUseNextActions = jest.fn();
const mockMarkWaveRead = jest.fn();

jest.mock("@/components/auth/Auth", () => ({
  useAuth: () => ({ setToast: mockSetToast }),
}));
jest.mock("@/components/first-visit/FirstVisitCard", () => ({
  __esModule: true,
  default: ({ step }: { step: string }) => <p>tour {step}</p>,
}));
jest.mock("@/services/api/common-api", () => ({
  commonApiPostWithoutBodyAndResponse: jest.fn(),
}));
jest.mock("@/hooks/useMarkWaveNotificationsRead", () => ({
  useMarkWaveNotificationsRead: () => mockMarkWaveRead,
}));
jest.mock("@/components/next-action/useNextActions", () => ({
  useNextActions: () => mockUseNextActions(),
}));
jest.mock("@/components/next-action/useNextPlaces", () => ({
  useNextPlaces: () => [{ id: "art", href: "/waves/main?tab=leaderboard" }],
}));
jest.mock("@/components/next-action/NextPlacesMenu", () => ({
  __esModule: true,
  default: ({ waiting }: { waiting: number }) => <nav>waiting {waiting}</nav>,
}));
jest.mock("@/components/next-action/NextReplyCard", () => ({
  __esModule: true,
  REPLY_TITLE_KEYS: { answered: "nextAction.reply.answered" },
  default: ({
    onSent,
    onLater,
  }: {
    onSent: () => void;
    onLater: (() => void) | null;
  }) => (
    <article>
      <h1>reply card</h1>
      <button onClick={onSent}>send</button>
      {onLater && <button onClick={onLater}>later</button>}
    </article>
  ),
}));
jest.mock("@/components/next-action/NextVoteCard", () => ({
  __esModule: true,
  getArtTitle: () => "Three hills",
  default: () => <h1>vote card</h1>,
}));
jest.mock("@/components/next-action/NextWaveCard", () => ({
  __esModule: true,
  getWaveActionTitle: () => "3 new posts",
  default: ({ onDone }: { onDone: () => Promise<void> }) => (
    <button onClick={() => void onDone()}>mark read</button>
  ),
}));
jest.mock("@/components/next-action/NextPostCard", () => ({
  __esModule: true,
  default: () => <h1>post card</h1>,
}));

const reply = {
  kind: "reply",
  id: "reply:1",
  notificationId: 7,
  reason: "answered",
  drop: { author: { handle: "kofi" }, wave: { name: "dive bar" } },
} as unknown as NextAction;
const vote = { kind: "vote", id: "vote:1", drop: {} } as unknown as NextAction;
const catchUp = {
  kind: "catchUp",
  id: "catchUp:1",
  wave: { id: "wave-1" },
} as unknown as NextAction;
const post: NextAction = { kind: "post", id: "post" };

const next = (actions: NextAction[], overrides = {}) => {
  const value = {
    actions,
    finish: jest.fn(),
    postpone: jest.fn(),
    opened: null,
    open: jest.fn(),
    vote: {},
    recentWaves: [],
    isNewcomer: false,
    isLoading: false,
    hasReplyError: false,
    ...overrides,
  };
  mockUseNextActions.mockReturnValue(value);
  return value;
};
const invalidateNotifications = jest.fn();
const wrapper = ({ children }: { children: ReactNode }) => (
  <ReactQueryWrapperContext.Provider
    value={{ invalidateNotifications } as never}
  >
    {children}
  </ReactQueryWrapperContext.Provider>
);

describe("NextView", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest
      .mocked(commonApiPostWithoutBodyAndResponse)
      .mockResolvedValue(undefined);
  });

  it("opens the first action, says why, and lists the rest", async () => {
    const value = next([reply, vote, post]);
    render(<NextView />, { wrapper });

    expect(
      screen.getByRole("heading", { name: "reply card" })
    ).toBeInTheDocument();
    expect(screen.getByText(/haven't read it yet/)).toBeInTheDocument();
    expect(screen.getByText("waiting 1")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Three hills/ }));
    expect(value.open).toHaveBeenCalledWith("vote:1");
  });

  it("marks the message read once the reply is sent", async () => {
    const value = next([reply, post]);
    render(<NextView />, { wrapper });
    await userEvent.click(screen.getByRole("button", { name: "send" }));

    expect(value.finish).toHaveBeenCalledWith("reply:1");
    expect(commonApiPostWithoutBodyAndResponse).toHaveBeenCalledWith({
      endpoint: "notifications/7/read",
    });
    await waitFor(() => expect(invalidateNotifications).toHaveBeenCalled());
  });

  it("offers later only when there is something else to do", async () => {
    const value = next([reply, post]);
    const { rerender } = render(<NextView />, { wrapper });
    await userEvent.click(screen.getByRole("button", { name: "later" }));
    expect(value.postpone).toHaveBeenCalledWith("reply:1");

    next([reply]);
    rerender(<NextView />);
    expect(screen.queryByRole("button", { name: "later" })).toBeNull();
  });

  it("shows only votes when asked", async () => {
    next([reply, vote, post]);
    render(<NextView />, { wrapper });
    await userEvent.click(screen.getByRole("button", { name: "Vote" }));
    expect(
      screen.getByRole("heading", { name: "vote card" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Then" })).toBeNull();
  });

  it("keeps the action when marking it read fails", async () => {
    const value = next([catchUp, post]);
    mockMarkWaveRead.mockRejectedValue(new Error("offline"));
    render(<NextView />, { wrapper });
    await userEvent.click(screen.getByRole("button", { name: "mark read" }));
    await waitFor(() =>
      expect(mockSetToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: "error" })
      )
    );
    expect(value.finish).not.toHaveBeenCalled();
  });

  it("still offers the rest when replies don't load", () => {
    next([post], { hasReplyError: true });
    render(<NextView />, { wrapper });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "post card" })
    ).toBeInTheDocument();
  });

  it("welcomes newcomers, and nobody else", () => {
    localStorage.clear();
    next([post], { isNewcomer: true });
    const { rerender } = render(<NextView />, { wrapper });
    expect(screen.getByText("tour new")).toBeInTheDocument();

    next([reply, post]);
    rerender(<NextView />);
    expect(screen.queryByText("tour new")).toBeNull();
  });
});
