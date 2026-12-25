import { render, screen } from "@testing-library/react";

import { daysToName, NAME_MIN_DAYS } from "@/app/join/daysToName";
import { buildJoinJourneyProgress } from "@/app/join/journeyProgress";
import { JourneyTimelineSection } from "@/app/join/JourneyTimelineSection";

const mockChainIdentityActive = jest.fn();
jest.mock("@/hooks/useIdentityMovePhase", () => ({
  useChainIdentityActive: () => mockChainIdentityActive(),
}));

const renderJourney = () =>
  render(
    <JourneyTimelineSection
      links={{
        profileHref: "/network/identity",
        subscriptionsHref: "/open-data/meme-subscriptions",
      }}
      locale="en-US"
      pageState="loggedOut"
      timelineProgress={buildJoinJourneyProgress("loggedOut", {
        hasParticipated: false,
        hasCollected: false,
      })}
    />
  );

it("counts the days to 1,000 TDH, and never fewer than the 30-day wait", () => {
  expect([1, 2, 3, 100].map(daysToName)).toEqual([79, 40, 30, 30]);
  expect(NAME_MIN_DAYS).toBe(30);
});

it("shows the wait for a name after holding a Meme, once identities moved", () => {
  mockChainIdentityActive.mockReturnValue(true);
  const { container } = renderJourney();
  const steps = [...container.querySelectorAll("article")].map(({ id }) => id);
  expect(steps).toEqual([
    "join-step-wallet",
    "join-step-profile",
    "join-step-waves",
    "join-step-collect",
    "join-step-message",
  ]);
  expect(screen.getByText("Claim your name")).toBeInTheDocument();
  expect(screen.getByText("79 days")).toBeInTheDocument();
});

it("makes no claim about names before identities move", () => {
  mockChainIdentityActive.mockReturnValue(false);
  renderJourney();
  expect(screen.queryByText("Claim your name")).toBeNull();
  expect(screen.queryByText("79 days")).toBeNull();
  expect(screen.getByText("Participate")).toBeInTheDocument();
});
