// "value" is sent to the backend as payment_type / shipping_method.
// Change the values here if your backend expects different strings.
export const PAYMENT_METHODS = [
  { value: "paystack", label: "Paystack" },
  { value: "flutterwave", label: "Flutterwave" },
] as const;

export const SHIPPING_METHODS = [
  { value: "air", label: "Air freight", hint: "Faster, usually costs more" },
  { value: "sea", label: "Sea freight", hint: "Slower, usually costs less" },
] as const;

export const DEFAULT_COUNTRY = "Nigeria";

// Payment options on the "Buy now" panel. "value" is sent as payment_method.
export const BUY_NOW_PAYMENT_METHODS = [
  { value: "card", label: "Debit or credit card", hint: "Pay by card in Naira" },
  { value: "transfer", label: "Bank transfer", hint: "Pay into a dedicated account number" },
  { value: "ussd", label: "Bank USSD", hint: "Pay with your bank's USSD code" },
] as const;