import { CIO_PROCESSES, getCioMap } from "@/lib/join-pathways/cioMap";
import { getDaysToName, getStackCost } from "@/lib/join-pathways/memeStacks";

describe("getCioMap", () => {
  it("never puts personal data, live systems or payments in the first pilot", () => {
    const { processes } = getCioMap({ processes: CIO_PROCESSES });
    expect(processes.pilot).toEqual([
      "identity",
      "approvals",
      "records",
      "agents",
    ]);
    expect(processes.later).toEqual(["payments"]);
    expect(processes.keep).toEqual(["customers", "realtime"]);
  });

  it("lists what to sort out first", () => {
    expect(
      getCioMap({
        hosting: "one",
        failover: "unknown",
        sensitivity: "regulated",
        keys: "provider",
        processes: ["records"],
      }).gaps
    ).toEqual(["regulated", "keys", "failover", "region"]);
    expect(
      getCioMap({
        hosting: "own",
        failover: "hours",
        sensitivity: "public",
        keys: "own",
        processes: ["records"],
      }).gaps
    ).toEqual([]);
  });
});

describe("meme stacks", () => {
  it("prices each stack at 0.06529 ETH a card", () => {
    expect(getStackCost(1)).toBe(0.06529);
    expect(getStackCost(10)).toBe(0.6529);
    expect(getStackCost(100)).toBe(6.529);
  });

  it("counts the days to 1,000 TDH as the cards arrive", () => {
    expect(getDaysToName(1)).toBe(79);
    expect(getDaysToName(10)).toBe(30);
    expect(getDaysToName(100)).toBe(30);
  });
});
