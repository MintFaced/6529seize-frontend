import { render, screen } from "@testing-library/react";

import PublicWaveFeed from "@/components/waves/PublicWaveFeed";
import {
  closePublicWavePreview,
  getOpenPublicWavePreview,
  getPublicWavePreviewDelay,
} from "@/components/waves/publicWavePreviewStore";

const feed = {
  waveId: "wave-1",
  waveName: "Public Wave",
  items: [
    {
      id: "drop-2",
      serialNo: 2,
      authorLabel: "Second",
      title: "A title",
      excerpt: "<img src=x onerror=alert(1)>",
      href: "/waves/wave-1?drop=drop-2",
    },
    {
      id: "drop-1",
      serialNo: 1,
      authorLabel: "First",
      title: null,
      excerpt: "Only text",
      href: "/waves/wave-1?drop=drop-1",
    },
  ],
};

let now = 0;
const setElapsed = (currentTime: number) => {
  const wrapper = screen.getByRole("region").parentElement!;
  wrapper.getAnimations = () => [{ currentTime } as unknown as Animation];
};

beforeAll(() => {
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value;
});

beforeEach(() => {
  now = 5_000;
  jest.spyOn(performance, "now").mockImplementation(() => now);
});

afterEach(() => {
  closePublicWavePreview("wave-1");
  jest.restoreAllMocks();
});

it("rebuilds the same messages from the page, as text", () => {
  const original = render(<PublicWaveFeed feed={feed} />);
  const html = original.container.innerHTML;

  const kept = getOpenPublicWavePreview("wave-1");
  original.unmount();
  const { container } = render(<PublicWaveFeed feed={kept!} />);

  expect(container.innerHTML).toBe(html);
  expect(container.querySelector("img")).toBeNull();
});

it("keeps the messages after React removes them, until the chat is ready", () => {
  const { unmount } = render(<PublicWaveFeed feed={feed} />);
  getOpenPublicWavePreview("wave-1");
  unmount();

  expect(getOpenPublicWavePreview("wave-1")?.items).toHaveLength(2);
  closePublicWavePreview("wave-1");
  expect(getOpenPublicWavePreview("wave-1")).toBeNull();
});

it("continues the delay instead of starting it again", () => {
  render(<PublicWaveFeed feed={feed} />);
  setElapsed(200);

  getOpenPublicWavePreview("wave-1");

  expect(getPublicWavePreviewDelay("wave-1")).toBe(300);
  now += 1_000;
  expect(getPublicWavePreviewDelay("wave-1")).toBe(0);
  expect(getPublicWavePreviewDelay("wave-2")).toBe(500);
});

it("has nothing for another wave or outside a wave", () => {
  render(<PublicWaveFeed feed={feed} />);

  expect(getOpenPublicWavePreview("wave-2")).toBeNull();
  expect(getOpenPublicWavePreview(null)).toBeNull();
});
