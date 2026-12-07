export type OrderStatus =
  | "payment_pending"
  | "pending"
  | "confirmed"
  | "delivered"
  | "cancelled"
  | "partially_confirmed"
  | "refund_required";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export interface OrderItem {
  id: string;

  product_id: string | null;
  vehicle_id: string | null;

  item_type: "product" | "vehicle";

  item_name: string;

  quantity: number;

  unit_price: number;
  subtotal: number;
  status?: string;
  colour?: string | null;

}

export interface Order {
  id: string;
  order_id:string;
  user_id: string;
  payment_id: string;

  address_id: string;
  
  amount: number;

  payment_method: string;

  status: OrderStatus;

  delivery_date: string;

  order_date?: string;
  updated_at?: string;
  refund_amount?: number | string;

  order_items: OrderItem[];
}

export interface PaginatedOrders {
  items: Order[];

  page: number;
  limit: number;

  total: number;
  pages: number;
}

export interface GetOrdersParams {
  page?: number;
  limit?: number;

  status?: OrderStatus;
  payment_status?: PaymentStatus;
  date_from?: string;
  date_to?: string;
  search?: string;
}

/** Body of POST /orders/ (matches CreateOrderSchema on the backend) */
export interface CreateOrderPayload {
  address_id?: string;
  payment_id?: string;
  address?: {
    address_line: string;
    location: string;
    country: string;
  };
  payment_type: string;
  amount: number;
  delivery_date: string; // ISO date-time
  shipping_method?: string;
}

export interface UpdateOrderStatusPayload {
  status: OrderStatus;
}
