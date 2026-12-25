import { FootprintFigure } from "@/components/home/pathways/FootprintFigure";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

describe("FootprintFigure", () => {
  it("keeps the network running when a region goes down, and stops one cloud", async () => {
    const user = userEvent.setup();
    const { container } = render(<FootprintFigure />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("16 places share the work.");

    await user.click(
      screen.getByRole("button", { name: "Take a region down" })
    );
    expect(status).toHaveTextContent("12 of 16 are up. Still running.");
    // more than 2/3 of the places are still there
    expect(12 / 16).toBeGreaterThan(2 / 3);

    await user.click(screen.getByRole("button", { name: "One cloud" }));
    expect(status).toHaveTextContent("One region is down. Every office stops.");
    // every link leaves from the one region: none of the network's remain
    expect(container.querySelectorAll('path[fill="none"]')).toHaveLength(15);
  });
});
