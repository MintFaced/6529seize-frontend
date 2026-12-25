import HeroHeader from "@/components/home/hero/HeroHeader";
import { render, screen } from "@testing-library/react";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ href, children, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

jest.mock("@/hooks/useBrowserLocale", () => ({
  useBrowserLocale: () => "en-US",
}));

describe("HeroHeader", () => {
  it("renders the hero heading copy without artwork", () => {
    const { container } = render(<HeroHeader />);

    const heading = screen.getByRole("heading", {
      name: "A human-protected network for information-intensive organizations",
    });

    expect(heading).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
    for (const promise of [
      "Migrate mission-critical data from cloud to on-chain.",
      "Access super-intelligence safely.",
      "Map your geography onto a decentralized footprint with global resiliency.",
    ]) {
      expect(screen.getByText(promise)).toBeInTheDocument();
    }
    expect(heading).toHaveClass("tw-font-semibold");
    expect(heading).not.toHaveClass("tw-font-medium");
  });

  it("keeps hyphenated headline words together", () => {
    render(<HeroHeader />);

    const heading = screen.getByRole("heading", { level: 1 });
    const unbroken = heading.querySelector(".tw-inline-block");

    expect(heading).toHaveTextContent(
      "A human-protected network for information-intensive organizations"
    );
    expect(unbroken).toHaveTextContent("human-protected");
  });

  it("says the network is in testing beside the promises", () => {
    render(<HeroHeader />);

    expect(
      screen.getByRole("link", {
        name: "In testing now. Plan and pilot first.",
      })
    ).toHaveAttribute("href", "/validator/guide");
  });

  it("renders a quick link to network health", () => {
    render(<HeroHeader />);

    const healthLink = screen.getByRole("link", {
      name: "Open network health dashboard",
    });

    expect(healthLink).toHaveAttribute("href", "/network/health");
  });

  it("hides the fixed health link inside the native app shell", () => {
    render(<HeroHeader />);

    expect(
      screen.getByRole("link", {
        name: "Open network health dashboard",
      })
    ).toHaveClass("[.capacitor-native_&]:tw-hidden");
  });
});
