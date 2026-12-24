// Finds code that only tests use. `knip.jsonc` cannot: its Node.js plugin sees
// `--test` in a package.json script and makes every `*.test.ts` file an entry,
// so whatever a test imports counts as used. This config turns that plugin off
// and keeps the rest of `knip.jsonc`.
//
//   6529 run deadcode:test-only
//
// An export that its own file also uses is not reported, because exporting a
// helper to test it directly is fine.
import { readFileSync } from "node:fs";
import ts from "typescript";

const { config: base, error } = ts.parseConfigFileTextToJson(
  "knip.jsonc",
  readFileSync(new URL("./knip.jsonc", import.meta.url), "utf8")
);
if (error) {
  throw new Error(ts.flattenDiagnosticMessageText(error.messageText, "\n"));
}

// Code that only tests used when this check was added. Delete a line when its
// code is removed or gets a real caller. Do not add lines for new code.
const known = JSON.parse(
  readFileSync(new URL("./knip.test-only.known.json", import.meta.url), "utf8")
);

export default {
  ...base,
  node: false,
  ignoreExportsUsedInFile: true,
  entry: [
    ...base.entry,
    // Node test files and a CLI that workflows and docs run by path.
    "ops/**/*.test.cjs",
    "ops/scripts/seo-validate-search-console-export.cjs",
    // Reached through the Turbopack browser alias in config/nextConfig.ts.
    "i18n/browserPreferenceDictionaries.server.ts",
    "i18n/sourceMessages.browser.ts",
  ],
  ignoreIssues: {
    ...base.ignoreIssues,
    "i18n/browserPreferenceDictionaries.server.ts": ["exports"],
    "i18n/sourceMessages.browser.ts": ["exports"],
    ...Object.fromEntries(known.files.map((file) => [file, ["files"]])),
    ...Object.fromEntries(
      known.exports.map((file) => [file, ["exports", "types"]])
    ),
  },
};
