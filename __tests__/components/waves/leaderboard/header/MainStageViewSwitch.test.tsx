import { fireEvent, render, screen } from "@testing-library/react";
import { MainStageViewSwitch } from "@/components/waves/leaderboard/header/MainStageViewSwitch";

it("names both places and reports the one chosen", () => {
  const onChange = jest.fn();
  render(<MainStageViewSwitch contributionsOnly={false} onChange={onChange} />);
  expect(screen.getByRole("group", { name: "What to show" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Art" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  const contributions = screen.getByRole("button", {
    name: "Proposed contributions",
  });
  expect(contributions).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(contributions);
  expect(onChange).toHaveBeenCalledWith(true);
});
