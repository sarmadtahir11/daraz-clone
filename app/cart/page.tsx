
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  const router = useRouter();

  const [authLoading, setAuthLoading] = useState(true);

  const items = useCartStore((state) => state.items);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();

        if (!response.ok || !data.success) {
          router.replace("/login");
          return;
        }
      } catch (error) {
        console.error("Authentication error:", error);
        router.replace("/login");
        return;
      }

      setAuthLoading(false);
    };

    checkUser();
  }, [router]);

  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-600">Checking login...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">

      {/* Header */}
      <header className="bg-orange-500 px-6 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-3xl font-bold">My Cart</h1>

          <Link href="/" className="font-medium hover:text-orange-100">
            Continue Shopping
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">

        {items.length === 0 ? (
          <div className="rounded-lg bg-white p-10 text-center shadow-sm">
            <h2 className="text-2xl font-bold">Your cart is empty</h2>

            <p className="mt-3 text-gray-500">
              Add some products to your cart first.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-md bg-orange-500 px-6 py-3 text-white hover:bg-orange-600"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-3">

            {/* Cart Products */}
            <div className="space-y-4 md:col-span-2">

              {items.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center gap-4">

                    {/* Product Image */}
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded bg-blue-100">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-4xl">🛍️</span>
                      )}
                    </div>

                    <div>
                      <h2 className="font-semibold">{item.name}</h2>

                      <p className="mt-1 font-bold text-orange-600">
                        Rs. {item.price.toLocaleString("en-PK")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => decreaseQuantity(item._id)}
                      className="rounded bg-gray-200 px-3 py-1 hover:bg-gray-300"
                    >
                      -
                    </button>

                    <span className="font-semibold">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => increaseQuantity(item._id)}
                      className="rounded bg-gray-200 px-3 py-1 hover:bg-gray-300"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-bold">
                      Rs. {(item.price * item.quantity).toLocaleString("en-PK")}
                    </p>

                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="mt-2 text-sm text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              <button
                onClick={clearCart}
                className="text-sm font-medium text-red-500 hover:text-red-700"
              >
                Clear Cart
              </button>

            </div>

            {/* Order Summary */}
            <div className="h-fit rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">Order Summary</h2>

              <div className="mt-5 flex justify-between">
                <span>Total Items</span>
                <span>
                  {items.reduce((total, item) => total + item.quantity, 0)}
                </span>
              </div>

              <div className="mt-4 flex justify-between border-t pt-4">
                <span className="font-semibold">Total Price</span>

                <span className="font-bold text-orange-600">
                  Rs. {totalPrice.toLocaleString("en-PK")}
                </span>
              </div>

              <button
  onClick={() => router.push("/checkout")}
  className="mt-6 w-full rounded-md bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600"
>
  Proceed to Checkout
</button>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
