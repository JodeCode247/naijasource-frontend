export const naira = (n: number | string | null | undefined) =>
  `₦${Number(n || 0).toLocaleString("en-NG")}`;

/** 18500 -> 14500 gives 22. Returns 0 when there is no real discount. */
export function percentOff(price: number, oldPrice?: number) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
