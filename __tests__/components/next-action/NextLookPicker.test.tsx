import NextLookPicker from "@/components/next-action/NextLookPicker";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const look = (name: string) => screen.getByRole("button", { name });

it("starts dark and remembers another choice", async () => {
  localStorage.clear();
  const { unmount } = render(<NextLookPicker />);
  expect(look("Dark")).toHaveAttribute("aria-pressed", "true");

  await userEvent.click(look("Paper"));
  expect(look("Paper")).toHaveAttribute("aria-pressed", "true");
  expect(look("Dark")).toHaveAttribute("aria-pressed", "false");

  unmount();
  render(<NextLookPicker />);
  expect(look("Paper")).toHaveAttribute("aria-pressed", "true");
});
