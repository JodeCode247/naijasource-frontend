import { OrderStatus, PaymentStatus } from "./order";

/** Body of POST /cart/item/add/ (field names match the backend) */
export interface AddCartProps {
  product_id: string;
  quantity?: number;
  colour?: string;
}


export interface RemoveCartItemPayload {
  cart_item_id: string;
}

export interface UpdateCartItemPayload {
  cart_item_id: string;
  quantity: number;
}

export interface CheckoutPayload {
  address_id?: string;

  address?: {
    address_line: string;
    location: string;
    country: string;
  };

  payment_type: string;

  delivery_date: string;

  shipping_method: string;
}

export type CartItemType = "product" | "vehicle";

export interface CartItem {
  id: string;
  item_id: string;
  item_type: CartItemType;
  name: string;
  image: string | null;
  price: number;
  quantity: number;
  colour: string | null;
  subtotal: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  total: number;
}

export interface CheckoutResponse {
  message: string;
}

/* ---------- Buy now (skips the cart) ---------- */

export type PaymentMethod = "card" | "transfer" | "ussd";

export interface BuyNowAddress {
  address_line: string;
  location: string;
  country: string;
  is_default: boolean;
}

/** Body of POST /checkout/buy-now */
export interface BuyNowPayload {
  item_type: "product" | "vehicle";
  item_id: string;
  quantity: number;
  address: BuyNowAddress | null;
  payment_method: PaymentMethod;
}

/** Shape depends on your backend (often an order plus a payment link) */
export type BuyNowResponse = Record<string, unknown>;

export interface GetOrdersParams {
  page?: number;
  limit?: number;

  status?: OrderStatus;
  payment_status?: PaymentStatus;

  /** YYYY-MM-DD, both ends included */
  date_from?: string;
  date_to?: string;

  search?: string;
}