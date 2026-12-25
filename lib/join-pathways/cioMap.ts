/**
 * The CIO path: six answers in, a first map out. Everything runs in the
 * browser. The verdicts follow what the network does today (Rule Set 19 of
 * 6529 Validator): identities, shared accounts, roles, votes and agent
 * charters are on the testnet; its currency is test money; a block takes 30
 * seconds; and what goes on-chain is public and stays.
 */
export const CIO_PROCESSES = [
  "identity",
  "approvals",
  "records",
  "agents",
  "payments",
  "customers",
  "realtime",
] as const;
export type CioProcess = (typeof CIO_PROCESSES)[number];

export const CIO_VERDICTS = ["pilot", "later", "keep"] as const;
export type CioVerdict = (typeof CIO_VERDICTS)[number];

export const CIO_CHOICES = {
  hosting: ["one", "many", "own", "saas"],
  regions: ["one", "few", "many"],
  failover: ["minutes", "hours", "days", "unknown"],
  sensitivity: ["public", "internal", "regulated"],
  keys: ["own", "provider", "unsure"],
} as const;
export type CioQuestion = keyof typeof CIO_CHOICES;

export type CioAnswers = {
  readonly [Question in CioQuestion]?:
    | (typeof CIO_CHOICES)[Question][number]
    | undefined;
} & { readonly processes: readonly CioProcess[] };

const VERDICT: Readonly<Record<CioProcess, CioVerdict>> = {
  identity: "pilot",
  approvals: "pilot",
  records: "pilot",
  agents: "pilot",
  payments: "later",
  customers: "keep",
  realtime: "keep",
};

export type CioGap = "regulated" | "keys" | "failover" | "region";

export interface CioMap {
  readonly processes: Readonly<Record<CioVerdict, readonly CioProcess[]>>;
  readonly gaps: readonly CioGap[];
}

export function getCioMap(answers: CioAnswers): CioMap {
  const chosen = CIO_PROCESSES.filter((process) =>
    answers.processes.includes(process)
  );
  const withVerdict = (verdict: CioVerdict) =>
    chosen.filter((process) => VERDICT[process] === verdict);
  const gaps: CioGap[] = [];
  if (answers.sensitivity === "regulated") gaps.push("regulated");
  if (answers.keys !== "own") gaps.push("keys");
  if (answers.failover === "unknown") gaps.push("failover");
  if (answers.hosting === "one") gaps.push("region");
  return {
    processes: {
      pilot: withVerdict("pilot"),
      later: withVerdict("later"),
      keep: withVerdict("keep"),
    },
    gaps,
  };
}
