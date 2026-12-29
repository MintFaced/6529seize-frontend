import { render, screen } from "@testing-library/react";
import { useDropDetailMetadata } from "@/components/waves/drop/useDropDetailMetadata";
import { LeaderboardActionPlan } from "@/components/waves/leaderboard/gallery/LeaderboardActionPlan";

jest.mock("@/components/waves/drop/useDropDetailMetadata", () => ({
  useDropDetailMetadata: jest.fn(),
}));

const drop = { id: "drop", metadata: [] } as never;
const show = (metadata: unknown, status: string) => {
  jest
    .mocked(useDropDetailMetadata)
    .mockReturnValue({ metadata, metadataState: { status } } as never);
  render(<LeaderboardActionPlan drop={drop} />);
};

it("shows the plan and says it is only the artist's commitment", () => {
  show(
    [{ data_key: "additional_action_plan", data_value: " 12 nodes " }],
    "ready"
  );
  expect(screen.getByTestId("leaderboard-action-plan")).toHaveTextContent(
    /^12 nodes$/
  );
  expect(
    screen.getByText(/does not confirm approval or delivery/)
  ).toBeVisible();
});

it.each([
  ["loading", /Loading the artist/],
  ["error", /could not be loaded/],
  ["ready", /No separate plan provided/],
])("explains a missing plan while %s", (status, text) => {
  show(status === "ready" ? [] : undefined, status);
  expect(screen.getByTestId("leaderboard-action-plan")).toHaveTextContent(text);
});
