import { render, screen } from "@testing-library/react";
import AboutSubscriptions from "@/components/about/AboutSubscriptions";

jest.mock("@/components/about/AboutSubscriptionsProfileButton", () => ({
  __esModule: true,
  default: () => <button type="button">Connect to Subscribe</button>,
}));

describe("AboutSubscriptions", () => {
  it("renders heading", () => {
    render(<AboutSubscriptions />);
    expect(
      screen.getByRole("heading", {
        name: "Subscription Minting",
        level: 1,
      })
    ).toBeInTheDocument();
  });

  it("says what the subscription balance can pay for", () => {
    render(<AboutSubscriptions />);

    expect(
      screen.getByText(
        "The balance pays only for subscription airdrops, never for a card you mint yourself."
      )
    ).toBeInTheDocument();
  });

  it("links to the subscriptions report", () => {
    render(<AboutSubscriptions />);

    const reportLink = screen.getByRole("link", {
      name: /Subscriptions Report$/,
    });
    expect(reportLink).toHaveAttribute("href", "/tools/subscriptions-report");
    expect(reportLink).toHaveClass("tw-text-iron-400");
    expect(reportLink).toHaveClass("tw-no-underline");
  });

  it("places the subscription action in the page content", () => {
    render(<AboutSubscriptions />);

    const heading = screen.getByRole("heading", {
      name: "Subscription Minting",
    });
    const action = screen.getByRole("button", {
      name: "Connect to Subscribe",
    });

    expect(action.compareDocumentPosition(heading)).toBe(
      Node.DOCUMENT_POSITION_PRECEDING
    );
  });

  it("explains subscribing in figures, with delegation details folded", () => {
    const { container } = render(<AboutSubscriptions />);

    for (const name of [
      "Top up",
      "Choose",
      "Receive",
      "Every week",
      "Your gas, next to minting yourself",
      "Will I get the card?",
    ]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
    expect(screen.getByText("Guaranteed")).toBeInTheDocument();
    const details = container.querySelector("details");
    expect(details).toBeInTheDocument();
    expect(details).not.toHaveAttribute("open");
    expect(screen.getByText("Delegation")).toBeInTheDocument();
  });

  it("keeps the refund warning, and says where to send ETH", () => {
    render(<AboutSubscriptions />);

    expect(screen.getByText("Top-ups are not refundable.")).toBeInTheDocument();
    expect(
      screen.getByText("You choose the cards, but 6529 can't send ETH back.", {
        exact: false,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/seize\.6529\.eth from any/)).toHaveTextContent(
      "A card costs 0.06529 ETH."
    );
  });

  it("draws the collector's gas: 100%, 20% and 2%", () => {
    render(<AboutSubscriptions />);
    for (const share of ["100%", "20%", "2%"]) {
      expect(screen.getByText(share)).toBeInTheDocument();
    }
  });

  it("states the top-up and opt-out deadlines in UTC without a US zone example", () => {
    // 00:00 UTC is 19:00 EST only in winter (20:00 EDT in summer), so a fixed
    // example in another zone is wrong for most of the year.
    const { container } = render(<AboutSubscriptions />);

    // The API closes a card when its mint day starts in UTC
    // (getSubscriptionCutoffMemeId), and the final list is built a minute later.
    expect(
      screen.getByText(
        "Each card closes at 00:00 UTC, as its mint day starts. Later top-ups count for the next card."
      )
    ).toBeInTheDocument();
    expect(container).not.toHaveTextContent(/\b(EST|EDT)\b/);
  });
});
