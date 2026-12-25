import { shouldShowNextMintInLatestDrop } from "@/helpers/mint-visibility.helpers";

describe("mint visibility helpers", () => {
  it("shows latest drop next mint only when the overall mint is complete", () => {
    expect(
      shouldShowNextMintInLatestDrop({
        isMintEnded: false,
        nextMintExists: false,
      })
    ).toBe(false);

    expect(
      shouldShowNextMintInLatestDrop({
        isMintEnded: true,
        nextMintExists: false,
      })
    ).toBe(false);

    expect(
      shouldShowNextMintInLatestDrop({
        isMintEnded: false,
        nextMintExists: true,
      })
    ).toBe(false);

    expect(
      shouldShowNextMintInLatestDrop({
        isMintEnded: true,
        nextMintExists: true,
      })
    ).toBe(true);
  });
});
