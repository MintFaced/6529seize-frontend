import { render, screen } from "@testing-library/react";
import PublicWaveFeed from "@/components/waves/PublicWaveFeed";
import { PublicWaveFeedReadyContext } from "@/components/waves/PublicWaveFeedReady";
import { closePublicWavePreview } from "@/components/waves/publicWavePreviewStore";
import WavesRouteLoading from "@/components/waves/WavesRouteLoading";

let mockPathname = "/waves/wave-1";
let mockSearchParams = new URLSearchParams();
jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
}));

it("uses the drop detail loader immediately when the URL names a drop", () => {
  mockSearchParams = new URLSearchParams("drop=submission-1");
  render(<WavesRouteLoading />);
  expect(screen.getByRole("status", { name: "Loading…" })).toBeInTheDocument();
  expect(
    screen.queryByTestId("stream-route-loading-shell")
  ).not.toBeInTheDocument();
});

it("keeps the wave loader for ordinary wave navigation", () => {
  mockSearchParams = new URLSearchParams();
  render(<WavesRouteLoading />);
  expect(screen.getByTestId("stream-route-loading-shell")).toBeInTheDocument();
  expect(screen.getByTestId("wave-chat-loading")).toBeInTheDocument();
  expect(screen.queryByTestId("single-drop-loading")).not.toBeInTheDocument();
});

it.each(["/waves", "/waves/create", "/waves/wave-1/decisions"])(
  "keeps %s on its own loading surface",
  (pathname) => {
    mockPathname = pathname;
    mockSearchParams = new URLSearchParams();
    render(<WavesRouteLoading />);
    expect(
      screen.getByTestId("stream-route-loading-shell")
    ).toBeInTheDocument();
    expect(screen.queryByTestId("wave-chat-loading")).not.toBeInTheDocument();
  }
);

describe("when the server's messages are already on screen", () => {
  const serverPage = () => (
    <PublicWaveFeed
      feed={{
        waveId: "wave-1",
        waveName: "Public Wave",
        items: [
          {
            id: "drop-1",
            authorLabel: "Reader",
            title: null,
            excerpt: "Public server content",
            href: "/waves/wave-1?drop=drop-1",
          },
        ],
      }}
    />
  );

  beforeAll(() => {
    globalThis.CSS ??= {} as typeof CSS;
    CSS.escape ??= (value: string) => value;
  });

  beforeEach(() => {
    mockPathname = "/waves/wave-1";
    mockSearchParams = new URLSearchParams();
  });

  afterEach(() => closePublicWavePreview("wave-1"));

  it.each([false, true])(
    "keeps them in place of the wave loader (sidebar: %s)",
    (showSidebar) => {
      const page = render(serverPage());
      const loading = render(<WavesRouteLoading showSidebar={showSidebar} />);
      page.unmount();

      expect(
        screen.getByRole("link", { name: "Public server content" })
      ).toHaveAttribute("href", "/waves/wave-1?drop=drop-1");
      expect(screen.getAllByRole("status")).toHaveLength(1);
      loading.unmount();
    }
  );

  it("still uses the detail loader when the URL names a drop", () => {
    render(serverPage()).unmount();
    mockSearchParams = new URLSearchParams("drop=submission-1");
    render(<WavesRouteLoading />);

    expect(screen.getByTestId("single-drop-loading")).toBeInTheDocument();
    expect(screen.queryByText("Public server content")).not.toBeInTheDocument();
  });

  it("does not show the latest messages when the URL names one message", () => {
    render(serverPage()).unmount();
    mockSearchParams = new URLSearchParams("serialNo=12");
    render(<WavesRouteLoading />);

    expect(screen.getByTestId("wave-chat-loading")).toBeInTheDocument();
    expect(screen.queryByText("Public server content")).not.toBeInTheDocument();
  });

  it("does not repeat them underneath the preview gate", () => {
    const page = render(serverPage());
    render(
      <PublicWaveFeedReadyContext value={() => undefined}>
        <WavesRouteLoading />
      </PublicWaveFeedReadyContext>
    );

    expect(screen.getAllByText("Public server content")).toHaveLength(1);
    page.unmount();
  });

  it("does not show them for another wave", () => {
    const page = render(serverPage());
    mockPathname = "/waves/wave-2";
    const loading = render(<WavesRouteLoading />);

    expect(loading.container).not.toHaveTextContent("Public server content");
    page.unmount();
  });
});
