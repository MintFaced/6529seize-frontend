import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "dotenv";
import { publicEnvSchema } from "@/config/env.schema";

// next.config.ts reads each schema key from the environment and stops on the
// first invalid value, so a copied .env.sample has to pass the same schema.
describe(".env.sample", () => {
  const sample = parse(
    readFileSync(path.resolve(__dirname, "../../.env.sample"), "utf8")
  );

  it("passes env validation when copied to .env unchanged", () => {
    const publicValues = Object.fromEntries(
      Object.keys(publicEnvSchema.shape).map((key) => [key, sample[key]])
    );

    const result = publicEnvSchema.safeParse(publicValues);

    expect(result.error?.issues ?? []).toEqual([]);
  });
});
