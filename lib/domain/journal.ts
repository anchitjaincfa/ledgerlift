import { sumMoney, usd, type Money } from "./money";
export type JournalAccount =
  | "marketplace_receivable" | "seller_recovery_income"
  | "seller_fee_expense" | "ledgerlift_fee_revenue";
export type JournalLine = Readonly<{
  account: JournalAccount; debit: Money; credit: Money; memo: string;
}>;
export type JournalEntry = Readonly<{
  id: string; eventId: string; occurredAt: string; lines: readonly JournalLine[];
}>;
export type Journal = Readonly<{ entries: readonly JournalEntry[] }>;
export const assertBalanced = (entry: JournalEntry): void => {
  const debits = sumMoney(entry.lines.map((line) => line.debit));
  const credits = sumMoney(entry.lines.map((line) => line.credit));
  if (debits.minor !== credits.minor) throw new Error("Journal entry " + entry.id + " is not balanced");
};
const fingerprint = (entry: JournalEntry): string => JSON.stringify({
  occurredAt: entry.occurredAt,
  lines: entry.lines.map((line) => ({
    account: line.account, debit: line.debit.minor,
    credit: line.credit.minor, memo: line.memo,
  })),
});
export const postJournalEntry = (journal: Journal, entry: JournalEntry): Journal => {
  assertBalanced(entry);
  const prior = journal.entries.find((item) => item.eventId === entry.eventId);
  if (!prior) return { entries: [...journal.entries, entry] };
  if (fingerprint(prior) !== fingerprint(entry))
    throw new Error("Idempotency conflict for journal event " + entry.eventId);
  return journal;
};
export const recoveryEntry = (
  id: string, eventId: string, occurredAt: string, amount: Money,
): JournalEntry => ({
  id, eventId, occurredAt,
  lines: [
    { account: "marketplace_receivable", debit: amount, credit: usd(0),
      memo: "Attributable recovery posted" },
    { account: "seller_recovery_income", debit: usd(0), credit: amount,
      memo: "Attributable recovery posted" },
  ],
});
export const feeEntry = (
  id: string, eventId: string, occurredAt: string, feeDelta: Money,
): JournalEntry => {
  const amount = usd(Math.abs(feeDelta.minor));
  const credit = feeDelta.minor < 0;
  return { id, eventId, occurredAt,
    lines: credit
      ? [
          { account: "ledgerlift_fee_revenue", debit: amount, credit: usd(0),
            memo: "Retroactive fee credit" },
          { account: "seller_fee_expense", debit: usd(0), credit: amount,
            memo: "Retroactive fee credit" },
        ]
      : [
          { account: "seller_fee_expense", debit: amount, credit: usd(0),
            memo: "Managed recovery fee" },
          { account: "ledgerlift_fee_revenue", debit: usd(0), credit: amount,
            memo: "Managed recovery fee" },
        ],
  };
};
