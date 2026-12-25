// The words and figures of the setup guide's start page. Each text is also a
// message in i18n/messages/validatorGuide.en-US.json, matched by its English.

/** A setup by the time it takes. Times are for you, not for the computer. */
export type ValidatorTier = {
  readonly time: string;
  readonly minutes: number;
  readonly title: string;
  readonly steps: readonly string[];
  /** The setup this one adds to. */
  readonly adds?: string;
  readonly action: string;
  readonly href: string;
};

export const VALIDATOR_WEIGHT = {
  cards: "Memes you hold",
  days: "Days you hold them",
  weight: "TDH: your weight",
  note: "Rarer cards earn more. Faster hardware adds nothing.",
} as const;

export const VALIDATOR_TIERS: readonly ValidatorTier[] = [
  {
    time: "5 minutes",
    minutes: 5,
    title: "Get in",
    steps: ["Connect a wallet", "Create your identity"],
    action: "Create your identity",
    href: "/network/identity",
  },
  {
    time: "1 hour",
    minutes: 60,
    title: "Run a validator",
    adds: "Everything in 5 minutes, plus:",
    steps: ["Buy a Meme", "Install the app", "Sign once with your wallet"],
    action: "Download the app",
    href: "/validator",
  },
  {
    time: "2 hours",
    minutes: 120,
    title: "Lock it down",
    adds: "Everything in 1 hour, plus:",
    steps: [
      "Keep your Memes in a vault wallet",
      "Join your wallets into one identity",
      "Delegate to a hot wallet",
    ],
    action: "Set up your wallets",
    href: "/safe-collecting",
  },
];

const minutes = (hour: number, minute = 0) => hour * 60 + minute;

export const VALIDATOR_DAY = {
  sign: {
    from: minutes(0, 15),
    to: minutes(19),
    label: "Signs the day's TDH, once",
    time: "00:15 to 19:00 UTC",
  },
  vote: { label: "Votes on blocks", time: "All day" },
  agree: { label: "The day is agreed", time: "Once over 2/3 of TDH signs" },
  first:
    "A new validator catches up first, in up to about 3 hours. Its first signature is usually the next day.",
} as const;

export const VALIDATOR_NEEDS: readonly {
  readonly figure: string;
  readonly text: string;
  readonly href: string;
}[] = [
  {
    figure: "1 Meme",
    text: "Or any 6529 NFT, in your wallet",
    href: "/validator/guide/identity#which-wallet-signs",
  },
  {
    figure: "4 GB",
    text: "Memory, or more",
    href: "/validator/guide/your-computer",
  },
  {
    figure: "190 GB",
    text: "Data a month, at home",
    href: "/validator/guide/keep-running#on-a-capped-data-plan",
  },
  {
    figure: "24/7",
    text: "Leave it on if you can",
    href: "/validator/guide/keep-running",
  },
];
