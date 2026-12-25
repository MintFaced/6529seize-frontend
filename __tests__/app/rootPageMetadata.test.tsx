jest.mock("@/config/serverEnv", () => ({
  isHomeDropClientFixtureEnabled: () => false,
}));
jest.mock("next/server", () => ({ connection: jest.fn() }));
jest.mock("@/app/(home)/homeDrop.server", () => ({
  getInitialHomeDrop: jest.fn(),
}));

import { generateMetadata } from "@/app/(home)/page";
import { getAppEnvironment } from "@/config/appEnvironment";
import { publicEnv } from "@/config/env";

describe("root page metadata", () => {
  it("uses the hero tagline for descriptions", () => {
    const metadata = generateMetadata();
    const expectedTitle = getAppEnvironment(publicEnv.BASE_ENDPOINT).title;
    const expectedDescription =
      "A human-protected network for information-intensive organizations. Migrate mission-critical data from cloud to on-chain, access super-intelligence safely, and map your geography onto a decentralized footprint.";

    expect(metadata.title).toBe(expectedTitle);
    expect(metadata.description).toBe(expectedDescription);
    expect(metadata.openGraph?.title).toBe(expectedTitle);
    expect(metadata.openGraph?.description).toBe(expectedDescription);
  });
});
