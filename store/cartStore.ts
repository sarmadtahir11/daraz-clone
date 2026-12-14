
import { create } from "zustand";
import type { CartStore } from "@/types";

const MAX_CART_QUANTITY = 99;
const CART_STORAGE_KEY = "daraz-cart";

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isCartLoading: false,

  // Browser localStorage se cart load karna
  loadCart: async () => {
    set({ isCartLoading: true });

    try {
      if (typeof window === "undefined") return;

      const savedCart = localStorage.getItem(CART_STORAGE_KEY);

      if (savedCart) {
        const items = JSON.parse(savedCart);

        if (Array.isArray(items)) {
          set({ items });
        }
      }
    } catch (error) {
      console.error("Load cart error:", error);
    } finally {
      set({ isCartLoading: false });
    }
  },

  // localStorage mein cart save karna
  saveCart: async (items) => {
    try {
      if (typeof window === "undefined") return;

      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Save cart error:", error);
    }
  },

  // Product add karna
  addToCart: (product) => {
    const currentItems = get().items;

    const existingItem = currentItems.find(
      (item) => item._id === product._id
    );

    if (existingItem && existingItem.quantity >= MAX_CART_QUANTITY) {
      return;
    }

    const updatedItems = existingItem
      ? currentItems.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...currentItems, { ...product, quantity: 1 }];

    set({ items: updatedItems });
    void get().saveCart(updatedItems);
  },

  // Product remove karna
  removeFromCart: (id) => {
    const updatedItems = get().items.filter(
      (item) => item._id !== id
    );

    set({ items: updatedItems });
    void get().saveCart(updatedItems);
  },

  // Quantity increase
  increaseQuantity: (id) => {
    const updatedItems = get().items.map((item) =>
      item._id === id && item.quantity < MAX_CART_QUANTITY
        ? { ...item, quantity: item.quantity + 1 }
        : item
    );

    set({ items: updatedItems });
    void get().saveCart(updatedItems);
  },

  // Quantity decrease
  decreaseQuantity: (id) => {
    const updatedItems = get().items
      .map((item) =>
        item._id === id
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
      .filter((item) => item.quantity > 0);

    set({ items: updatedItems });
    void get().saveCart(updatedItems);
  },

  // Cart clear karna
  clearCart: () => {
    set({ items: [] });
    void get().saveCart([]);
  },
}));
