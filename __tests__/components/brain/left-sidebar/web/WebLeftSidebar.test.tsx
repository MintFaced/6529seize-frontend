import WebLeftSidebar from "@/components/brain/left-sidebar/web/WebLeftSidebar";
import { SidebarProvider } from "@/hooks/useSidebarState";
import { render, screen } from "@testing-library/react";

const mockUsePathname = jest.fn();

jest.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}));
jest.mock("@/components/next-action/NextPlacesMenu", () => ({
  __esModule: true,
  default: () => <nav data-testid="places" />,
}));
jest.mock("@/components/brain/left-sidebar/web/WebDirectMessagesList", () => ({
  __esModule: true,
  default: () => <div data-testid="messages-list" />,
}));

const renderSidebar = (pathname: string, isCollapsed = false) => {
  mockUsePathname.mockReturnValue(pathname);
  render(
    <SidebarProvider>
      <WebLeftSidebar isCollapsed={isCollapsed} />
    </SidebarProvider>
  );
};

describe("WebLeftSidebar", () => {
  it("shows the menu of places beside a wave", () => {
    renderSidebar("/waves/wave-1");
    expect(screen.getByTestId("places")).toBeInTheDocument();
    expect(screen.queryByTestId("messages-list")).not.toBeInTheDocument();
  });

  it("offers only the expand button when collapsed", () => {
    renderSidebar("/waves/wave-1", true);
    expect(screen.queryByTestId("places")).not.toBeInTheDocument();
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("keeps the conversation list in messages", () => {
    renderSidebar("/messages/thread");
    expect(screen.getByTestId("messages-list")).toBeInTheDocument();
    expect(screen.queryByTestId("places")).not.toBeInTheDocument();
  });
});
