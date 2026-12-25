// The setup guide's pages under /validator/guide, in reading order. The
// first entry is the start page.

import type {
  ValidatorGuidePageText,
  ValidatorGuidePath,
} from "./guidePageTypes";
import { GUIDE_PAGES_PART_1 } from "./guidePagesPart1";
import { GUIDE_PAGES_PART_2 } from "./guidePagesPart2";
import { GUIDE_PAGES_PART_3 } from "./guidePagesPart3";
import { VALIDATOR_FEEDBACK_WAVE_HREF } from "./pageText";

export const VALIDATOR_GUIDE_PAGES: readonly ValidatorGuidePageText[] = [
  ...GUIDE_PAGES_PART_1,
  ...GUIDE_PAGES_PART_2,
  ...GUIDE_PAGES_PART_3,
].map(({ lines, ...page }) => ({
  ...page,
  markdown: lines
    .join("\n")
    .replaceAll("](WAVE)", `](${VALIDATOR_FEEDBACK_WAVE_HREF})`),
}));

// What the paths cost a month in dollars, and use in GB of data, for the
// cards' bars. The home data and AWS's prices are from November 2026.
const HOME_DATA_GB = 190;
const CLOUD_DATA_GB = 33;
const HOME_BOX_POWER_USD = 3.3;
const CLOUD_USD = 31;

export const VALIDATOR_GUIDE_PATHS: readonly ValidatorGuidePath[] = [
  {
    title: "A computer you already have",
    href: "/validator/guide/your-computer",
    summary: "Your PC or Mac, left on",
    tag: "Start here",
    facts: [
      { label: "Cost a month", value: "Its power, nothing to buy" },
      { label: "Data a month", value: "190 GB", share: 1 },
      { label: "You do", value: "Install an app" },
    ],
  },
  {
    title: "An always-on box at home",
    href: "/validator/guide/home-box",
    summary: "A mini PC, Mac mini or Raspberry Pi",
    tag: "Best for the network",
    facts: [
      {
        label: "Cost a month",
        value: "$1.10-3.30 of power, estimated",
        share: HOME_BOX_POWER_USD / CLOUD_USD,
      },
      { label: "Data a month", value: "190 GB", share: 1 },
      { label: "You do", value: "Set up the box, install an app" },
    ],
  },
  {
    title: "A cloud server",
    href: "/validator/guide/cloud",
    summary: "A server you rent from Amazon (AWS)",
    tag: "Only if home won't work",
    facts: [
      { label: "Cost a month", value: "$31 (November 2026)", share: 1 },
      {
        label: "Data a month",
        value: "33 GB",
        share: CLOUD_DATA_GB / HOME_DATA_GB,
      },
      { label: "You do", value: "17 steps, some in a terminal" },
    ],
  },
];
