/** If the backend returns a payment link, the customer should be sent there. */
export function readPaymentUrl(order: unknown): string | null {
  const record = (order ?? {}) as Record<string, unknown>;
  for (const key of ["authorization_url", "payment_url", "checkout_url", "link"]) {
    const value = record[key];
    if (typeof value === "string" && value.startsWith("http")) return value;
  }
  return null;
}