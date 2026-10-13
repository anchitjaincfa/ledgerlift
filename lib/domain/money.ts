export type Currency = "USD";
export type Money = Readonly<{ minor: number; currency: Currency; readonly __brand: "Money" }>;
export const usd = (minor: number): Money => {
  if (!Number.isSafeInteger(minor)) throw new Error("Money must use integer minor units");
  return { minor, currency: "USD", __brand: "Money" };
};
export const assertSameCurrency = (a: Money, b: Money): void => {
  if (a.currency !== b.currency) throw new Error("Currency mismatch");
};
export const addMoney = (a: Money, b: Money): Money => {
  assertSameCurrency(a, b);
  return usd(a.minor + b.minor);
};
export const subtractMoney = (a: Money, b: Money): Money => {
  assertSameCurrency(a, b);
  return usd(a.minor - b.minor);
};
export const negateMoney = (value: Money): Money => usd(-value.minor);
export const sumMoney = (values: readonly Money[]): Money => values.reduce(addMoney, usd(0));
export const feeFor = (base: Money, bps: number): Money => {
  if (!Number.isSafeInteger(bps) || bps < 0) throw new Error("Basis points must be a non-negative integer");
  return usd(Math.round((base.minor * bps) / 10_000));
};
export const minMoney = (a: Money, b: Money): Money => {
  assertSameCurrency(a, b);
  return a.minor <= b.minor ? a : b;
};
export const formatMoney = (value: Money): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency", currency: value.currency,
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(value.minor / 100);
