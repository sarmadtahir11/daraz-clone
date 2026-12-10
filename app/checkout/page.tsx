
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

interface CheckoutFormData {
  fullName: string;
  phone: string;
  address: string;
  city: string;
}

export default function CheckoutPage() {
  const router = useRouter();

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const [authLoading, setAuthLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>();

  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();

        if (!response.ok || !data.success) {
          router.push("/login");
          return;
        }
      } catch {
        router.push("/login");
        return;
      }

      setAuthLoading(false);
    }

    checkAuth();
  }, [router]);

  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const onSubmit = async (data: CheckoutFormData) => {
    setMessage("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          items: items.map((item) => ({
            _id: item._id,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(result.message || "Failed to place order");
        return;
      }

      clearCart();
      setOrderId(result.orderId);
      setMessage("Your order has been placed successfully!");
    } catch (error) {
      console.error("Order error:", error);
      setMessage("Something went wrong. Please try again.");
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 text-gray-800">
        Checking login...
      </div>
    );
  }

  if (orderId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
        <div className="w-full max-w-lg rounded-lg bg-white p-8 text-center shadow">
          <h1 className="text-2xl font-bold text-green-600">
            Order Placed Successfully!
          </h1>

          <p className="mt-4 text-gray-700">
            Thank you for shopping with us.
          </p>

          <p className="mt-3 break-all text-sm text-gray-600">
            Order ID: {orderId}
          </p>

          <p className="mt-3 font-medium text-gray-800">
            Payment Method: Cash on Delivery
          </p>

          <Link
            href="/"
            className="mt-6 inline-block rounded bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 p-10 text-center text-gray-800">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>

        <Link href="/" className="mt-4 inline-block text-orange-600">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10 text-gray-800">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          Checkout
        </h1>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Delivery Information */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="rounded-lg bg-white p-6 shadow"
          >
            <h2 className="mb-6 text-xl font-semibold text-gray-900">
              Delivery Information
            </h2>

            <div className="mb-4">
              <label className="mb-2 block font-medium text-gray-700">
                Full Name
              </label>

              <input
                {...register("fullName", {
                  required: "Full name is required",
                })}
                className="w-full rounded border border-gray-300 p-3 text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
                placeholder="Enter your full name"
              />

              {errors.fullName && (
                <p className="text-sm text-red-500">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label className="mb-2 block font-medium text-gray-700">
                Phone Number
              </label>

              <input
                {...register("phone", {
                  required: "Phone number is required",
                  pattern: {
                    value: /^03\d{9}$/,
                    message: "Enter a valid number, e.g. 03XXXXXXXXX",
                  },
                })}
                className="w-full rounded border border-gray-300 p-3 text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
                placeholder="03XXXXXXXXX"
              />

              {errors.phone && (
                <p className="text-sm text-red-500">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label className="mb-2 block font-medium text-gray-700">
                Complete Address
              </label>

              <textarea
                {...register("address", {
                  required: "Address is required",
                })}
                className="w-full rounded border border-gray-300 p-3 text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
                rows={3}
                placeholder="Enter your complete address"
              />

              {errors.address && (
                <p className="text-sm text-red-500">
                  {errors.address.message}
                </p>
              )}
            </div>

            <div className="mb-6">
              <label className="mb-2 block font-medium text-gray-700">
                City
              </label>

              <input
                {...register("city", {
                  required: "City is required",
                })}
                className="w-full rounded border border-gray-300 p-3 text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none"
                placeholder="Enter your city"
              />

              {errors.city && (
                <p className="text-sm text-red-500">
                  {errors.city.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isSubmitting ? "Placing Order..." : "Place Order"}
            </button>

            {message && (
              <p className="mt-4 text-center text-red-600">
                {message}
              </p>
            )}
          </form>

          {/* Order Summary */}
          <div className="h-fit rounded-lg bg-white p-6 shadow">
            <h2 className="mb-6 text-xl font-semibold text-gray-900">
              Order Summary
            </h2>

            {items.map((item) => (
              <div
                key={item._id}
                className="mb-4 flex justify-between gap-3 border-b border-gray-200 pb-3"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {item.name}
                  </p>

                  <p className="text-sm text-gray-600">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className="font-semibold text-gray-900">
                  Rs. {(item.price * item.quantity).toLocaleString("en-PK")}
                </p>
              </div>
            ))}

            <div className="flex justify-between border-t border-gray-200 pt-4">
              <span className="font-semibold text-gray-800">
                Total Price
              </span>

              <span className="font-bold text-orange-600">
                Rs. {totalPrice.toLocaleString("en-PK")}
              </span>
            </div>

            <p className="mt-4 text-sm text-gray-600">
              Payment Method: Cash on Delivery
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
