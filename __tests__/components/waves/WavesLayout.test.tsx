import WavesLayout from "@/components/waves/layout/WavesLayout";
import { render, screen } from "@testing-library/react";
import type React from "react";
import { renderToString } from "react-dom/server";

let mockPathname = "/waves";
let mockSearchParams = new URLSearchParams();
jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
}));

const mockUseAuthenticatedContent = jest.fn();
const mockUseDeviceInfo = jest.fn();
const mockMarkMobileLaunchStep = jest.fn();
const mockScheduleMobileLaunchFlush = jest.fn();

jest.mock("@/utils/monitoring/mobileLaunchTiming", () => ({
  markMobileLaunchStep: (...args: unknown[]) =>
    mockMarkMobileLaunchStep(...args),
  scheduleMobileLaunchFlush: (...args: unknown[]) =>
    mockScheduleMobileLaunchFlush(...args),
}));

jest.mock("../../../hooks/useAuthenticatedContent", () => ({
  useAuthenticatedContent: () => mockUseAuthenticatedContent(),
}));

jest.mock("../../../hooks/useDeviceInfo", () => ({
  __esModule: true,
  default: () => mockUseDeviceInfo(),
}));

jest.mock("@/components/waves/WavesDesktop", () => ({
  __esModule: true,
  default: ({
    children,
    showLeftSidebar = true,
  }: {
    readonly children: React.ReactNode;
    readonly showLeftSidebar?: boolean;
  }) => (
    <div
      data-testid="waves-desktop"
      data-show-left-sidebar={String(showLeftSidebar)}
    >
      {children}
    </div>
  ),
}));

jest.mock("@/components/waves/WavesMobile", () => ({
  __esModule: true,
  default: ({ children }: { readonly children: React.ReactNode }) => (
    <div data-testid="waves-mobile">{children}</div>
  ),
}));

jest.mock("@/components/common/ConnectWallet", () => ({
  __esModule: true,
  default: () => <div data-testid="connect-wallet">Connect Wallet</div>,
}));

describe("WavesLayout", () => {
  beforeEach(() => {
    mockPathname = "/waves";
    mockSearchParams = new URLSearchParams();
    mockMarkMobileLaunchStep.mockClear();
    mockScheduleMobileLaunchFlush.mockClear();
    mockUseAuthenticatedContent.mockReturnValue({
      contentState: "not-authenticated",
    });
    mockUseDeviceInfo.mockReturnValue({ isApp: false, isMobileDevice: false });
  });

  it("renders WavesDesktop and children for logged-out web users", () => {
    render(
      <WavesLayout>
        <div data-testid="wave-content">Real wave content</div>
      </WavesLayout>
    );

    expect(screen.getByTestId("wave-content")).toBeInTheDocument();
    expect(screen.getByTestId("waves-desktop")).toHaveAttribute(
      "data-show-left-sidebar",
      "true"
    );
    expect(screen.queryByTestId("waves-mobile")).not.toBeInTheDocument();
    expect(mockMarkMobileLaunchStep).toHaveBeenCalledWith(
      "route_first_useful_content"
    );
    expect(mockScheduleMobileLaunchFlush).toHaveBeenCalledWith(
      "waves_content_visible",
      250
    );
  });

  it("tracks the visible bottom only in desktop wave threads", () => {
    const original = Object.getOwnPropertyDescriptor(window, "visualViewport");
    const viewport = Object.assign(new EventTarget(), {
      height: 600,
      offsetTop: 0,
    });
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: viewport,
    });
    try {
      const desktop = {
        isApp: false,
        isMobileDevice: false,
        isAppleMobile: false,
        hasTouchScreen: false,
      };
      mockUseDeviceInfo.mockReturnValue(desktop);
      const { container, rerender } = render(<WavesLayout>Chat</WavesLayout>);
      const shell = container.firstElementChild as HTMLElement;
      const height = () =>
        shell.style.getPropertyValue("--layout-viewport-height");
      expect(height()).toBe("");
      mockPathname = "/waves/wave-1";
      rerender(<WavesLayout>Chat</WavesLayout>);
      expect(height()).toBe("min(100svh, 600px)");
      viewport.offsetTop = 40;
      viewport.dispatchEvent(new Event("scroll"));
      expect(height()).toBe("min(100svh, 640px)");
      viewport.height = 550;
      viewport.dispatchEvent(new Event("resize"));
      expect(height()).toBe("min(100svh, 590px)");

      for (const device of [
        { isMobileDevice: true },
        { isApp: true },
        { hasTouchScreen: true },
        { isAppleMobile: true },
      ]) {
        mockUseDeviceInfo.mockReturnValue({ ...desktop, ...device });
        rerender(<WavesLayout>Chat</WavesLayout>);
        // A leaked desktop listener would write a new height after this resize.
        viewport.height += 10;
        viewport.dispatchEvent(new Event("resize"));
        expect(height()).toBe("");
      }
      mockUseDeviceInfo.mockReturnValue(desktop);
      rerender(<WavesLayout>Chat</WavesLayout>);
      expect(height()).toBe("min(100svh, 630px)");
      mockPathname = "/waves";
      rerender(<WavesLayout>Chat</WavesLayout>);
      viewport.offsetTop = 0;
      viewport.dispatchEvent(new Event("scroll"));
      expect(height()).toBe("");
    } finally {
      if (original) Object.defineProperty(window, "visualViewport", original);
      else Reflect.deleteProperty(window, "visualViewport");
    }
  });

  it.each(["", "drop=drop-1"])(
    "has the page in its first render, with no shell loader (?%s)",
    (query) => {
      mockPathname = "/waves/wave-1";
      mockSearchParams = new URLSearchParams(query);

      const html = renderToString(<WavesLayout>Wave content</WavesLayout>);

      expect(html).toContain("Wave content");
      expect(html).not.toContain("stream-route-loading-shell");
      expect(html).not.toContain("single-drop-loading");
    }
  );

  it("renders WavesMobile and children for logged-out app users", () => {
    mockUseDeviceInfo.mockReturnValue({ isApp: true, isMobileDevice: true });

    render(
      <WavesLayout>
        <div data-testid="wave-content">Real wave content</div>
      </WavesLayout>
    );

    expect(screen.getByTestId("wave-content")).toBeInTheDocument();
    expect(screen.getByTestId("waves-mobile")).toBeInTheDocument();
    expect(screen.queryByTestId("waves-desktop")).not.toBeInTheDocument();
    expect(screen.queryByTestId("connect-wallet")).not.toBeInTheDocument();
  });

  it("shows a loading skeleton while keeping real content hidden during auth loading", () => {
    mockUseAuthenticatedContent.mockReturnValue({
      contentState: "loading",
    });

    render(
      <WavesLayout>
        <div data-testid="wave-content">Real wave content</div>
      </WavesLayout>
    );

    expect(screen.getByTestId("waves-desktop")).toBeInTheDocument();
    expect(
      screen.getByRole("status", { name: "Loading waves" })
    ).toBeInTheDocument();
    expect(screen.queryByTestId("wave-content")).not.toBeInTheDocument();
    expect(screen.queryByTestId("connect-wallet")).not.toBeInTheDocument();
  });

  it("preserves route-owned server content through auth restoration instead of flashing discovery cards", () => {
    mockPathname = "/waves/wave-1";
    mockUseAuthenticatedContent.mockReturnValue({ contentState: "loading" });
    render(
      <WavesLayout>
        <div data-testid="server-wave-feed">Public wave posts</div>
      </WavesLayout>
    );
    expect(screen.getByTestId("server-wave-feed")).toBeInTheDocument();
    expect(
      screen.queryByRole("status", { name: "Loading waves" })
    ).not.toBeInTheDocument();
  });

  it("renders Waves content while layout measurement is settling", () => {
    mockUseAuthenticatedContent.mockReturnValue({
      contentState: "measuring",
    });

    render(
      <WavesLayout>
        <div data-testid="wave-content">Real wave content</div>
      </WavesLayout>
    );

    expect(screen.getByTestId("waves-desktop")).toBeInTheDocument();
    expect(screen.getByTestId("wave-content")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByTestId("connect-wallet")).not.toBeInTheDocument();
  });

  it("renders Waves content read-only when profile setup is needed", () => {
    mockUseAuthenticatedContent.mockReturnValue({
      contentState: "needs-profile",
    });
    mockUseDeviceInfo.mockReturnValue({ isApp: true, isMobileDevice: true });

    render(
      <WavesLayout>
        <div data-testid="wave-content">Real wave content</div>
      </WavesLayout>
    );

    expect(screen.getByTestId("wave-content")).toBeInTheDocument();
    expect(screen.queryByTestId("waves-desktop")).not.toBeInTheDocument();
    expect(screen.getByTestId("waves-mobile")).toBeInTheDocument();
    expect(screen.queryByTestId("connect-wallet")).not.toBeInTheDocument();
  });

  it("shows unavailable message instead of Waves content when content is not available", () => {
    mockUseAuthenticatedContent.mockReturnValue({
      contentState: "not-available",
    });
    mockUseDeviceInfo.mockReturnValue({ isApp: true, isMobileDevice: true });

    render(
      <WavesLayout>
        <div data-testid="wave-content">Real wave content</div>
      </WavesLayout>
    );

    expect(
      screen.getByText("This content is not available.")
    ).toBeInTheDocument();
    expect(screen.queryByTestId("wave-content")).not.toBeInTheDocument();
    expect(screen.queryByTestId("waves-desktop")).not.toBeInTheDocument();
    expect(screen.queryByTestId("waves-mobile")).not.toBeInTheDocument();
    expect(screen.queryByTestId("connect-wallet")).not.toBeInTheDocument();
  });
});
