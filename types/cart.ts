export interface CartItem {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface CartStore {
  items: CartItem[];
  isCartLoading: boolean;
  addToCart: (product: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  increaseQuantity: (id: string) => void;
  decreaseQuantity: (id: string) => void;
  clearCart: () => void;
  loadCart: () => Promise<void>;
  saveCart: (items: CartItem[]) => Promise<void>;
}
