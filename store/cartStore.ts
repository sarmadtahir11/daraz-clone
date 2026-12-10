
import { create } from "zustand";
import type { CartStore } from "@/types";

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isCartLoading: false,

  // MongoDB se cart load karna
  loadCart: async () => {
    set({ isCartLoading: true });

    try {
      const response = await fetch("/api/cart");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load cart");
      }

      set({ items: data.items });
    } catch (error) {
      console.error("Load cart error:", error);
    } finally {
      set({ isCartLoading: false });
    }
  },

  // MongoDB mein cart save karna
  saveCart: async (items) => {
    try {
      const response = await fetch("/api/cart", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ items }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save cart");
      }
    } catch (error) {
      console.error("Save cart error:", error);
    }
  },

  // Product add karna
  addToCart: (product) => {
    const existingItem = get().items.find(
      (item) => item._id === product._id
    );

    const updatedItems = existingItem
      ? get().items.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...get().items, { ...product, quantity: 1 }];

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
      item._id === id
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
