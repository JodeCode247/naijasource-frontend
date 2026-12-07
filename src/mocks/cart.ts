/** Sample data for the checkout page preview. Replace with getCart() when checkout is wired up. */
export interface MockCartLine {
  id: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
  seller: string;
}

export const cartItems: MockCartLine[] = [
  { id: "1", title: "Wireless Bluetooth Headphones", image: "/products/headphone.jpg", price: 14500, quantity: 2, seller: "Shenzhen Electronics" },
  { id: "2", title: "Premium Smart Watch", image: "/products/watch.jpg", price: 22000, quantity: 1, seller: "Tech Store China" },
];
