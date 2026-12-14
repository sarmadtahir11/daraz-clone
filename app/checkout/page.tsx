
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";

import { useCartStore } from "@/store/cartStore";
import type { CheckoutFormData } from "@/types";

import Button from "@/components/Button";
import Input, { Textarea } from "@/components/Input";
import Form from "@/components/Form";

import { getCurrentUser } from "@/services/authService";

import {
  UI_STYLES,
  BUTTON_STYLES,
} from "@/constants";

export default function CheckoutPage() {
  const router = useRouter();

  const items = useCartStore((state) => state.items);
  const loadCart = useCartStore((state) => state.loadCart);
  const isCartLoading = useCartStore((state) => state.isCartLoading);
  const clearCart = useCartStore((state) => state.clearCart);

  const [authLoading, setAuthLoading] = useState(true);
  const [customerDetails, setCustomerDetails] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
  });

  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    async function checkAuth() {
      try {
        const user = await getCurrentUser();

        if (!user) {
          router.replace("/login");
          return;
        }

        setCustomerDetails({
          fullName: user.name || "",
          phone: user.phone || "",
          address: user.address || "",
          city: user.city || "",
        });

        await loadCart();
      } catch (error) {
        console.error("Authentication error:", error);
        router.replace("/login");
      } finally {
        setAuthLoading(false);
      }
    }

    checkAuth();
  }, [router, loadCart]);

  const handleFormReady = useCallback(
    (reset: (data?: CheckoutFormData) => void) => {
      reset(customerDetails);
    },
    [customerDetails]
  );

  const orderMutation = useMutation({
    mutationFn: async (data: CheckoutFormData) => {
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
        throw new Error(result.message || "Failed to place order");
      }

      return result;
    },

    onSuccess: (result) => {
      clearCart();
      setOrderId(result.orderId);
      setMessage("Your order has been placed successfully!");
    },

    onError: (error) => {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    },
  });

  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const onSubmit = (data: CheckoutFormData) => {
    setMessage("");
    orderMutation.mutate(data);
  };

  if (authLoading || isCartLoading) {
    return (
      <div className={UI_STYLES.loading}>
        Loading checkout...
      </div>
    );
  }

  if (orderId) {
    return (
      <div className={UI_STYLES.checkoutSuccessWrapper}>
        <div className={UI_STYLES.checkoutSuccessCard}>
          <h1 className={UI_STYLES.checkoutSuccessTitle}>
            Order Placed Successfully!
          </h1>

          <p className={UI_STYLES.checkoutSuccessText}>
            Thank you for shopping with us.
          </p>

          <p className={UI_STYLES.checkoutOrderId}>
            Order ID: {orderId}
          </p>

          <p className={UI_STYLES.checkoutSuccessPayment}>
            Payment Method: Cash on Delivery
          </p>

          <Link href="/" className={BUTTON_STYLES.shopNow}>
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={UI_STYLES.checkoutEmpty}>
        <h1 className={UI_STYLES.checkoutEmptyTitle}>
          Your cart is empty
        </h1>

        <Link href="/" className={UI_STYLES.checkoutEmptyLink}>
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className={UI_STYLES.checkoutPage}>
      <div className={UI_STYLES.checkoutContainer}>
        <h1 className={UI_STYLES.checkoutTitle}>
          Checkout
        </h1>

        <div className={UI_STYLES.checkoutGrid}>
          <Form<CheckoutFormData>
            onSubmit={onSubmit}
            onFormReady={handleFormReady}
            className={UI_STYLES.checkoutForm}
          >
            {({ register, errors }) => (
              <>
                <h2 className={UI_STYLES.checkoutSectionTitle}>
                  Delivery Information
                </h2>

                <div className={UI_STYLES.checkoutField}>
                  <Input
                    label="Full Name"
                    placeholder="Enter your full name"
                    registration={register("fullName", {
                      required: "Full name is required",
                    })}
                    error={errors.fullName?.message}
                  />
                </div>

                <div className={UI_STYLES.checkoutField}>
                  <Input
                    label="Phone Number"
                    type="tel"
                    placeholder="03XXXXXXXXX"
                    registration={register("phone", {
                      required: "Phone number is required",
                      pattern: {
                        value: /^03\d{9}$/,
                        message: "Enter a valid number, e.g. 03XXXXXXXXX",
                      },
                    })}
                    error={errors.phone?.message}
                  />
                </div>

                <div className={UI_STYLES.checkoutField}>
                  <Textarea
                    label="Complete Address"
                    placeholder="Enter your complete address"
                    registration={register("address", {
                      required: "Address is required",
                    })}
                    error={errors.address?.message}
                    rows={3}
                    className={UI_STYLES.checkoutTextarea}
                    labelClassName={UI_STYLES.checkoutTextareaLabel}
                    errorClassName={UI_STYLES.checkoutError}
                  />
                </div>

                <div className={UI_STYLES.checkoutLastField}>
                  <Input
                    label="City"
                    placeholder="Enter your city"
                    registration={register("city", {
                      required: "City is required",
                    })}
                    error={errors.city?.message}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={orderMutation.isPending}
                  className={BUTTON_STYLES.checkout}
                >
                  {orderMutation.isPending
                    ? "Placing Order..."
                    : "Place Order"}
                </Button>

                {message && (
                  <p className={UI_STYLES.checkoutMessage}>
                    {message}
                  </p>
                )}
              </>
            )}
          </Form>

          <div className={UI_STYLES.cartSummary}>
            <h2 className={UI_STYLES.checkoutSectionTitle}>
              Order Summary
            </h2>

            {items.map((item) => (
              <div
                key={item._id}
                className={UI_STYLES.checkoutSummaryItem}
              >
                <div>
                  <p className={UI_STYLES.checkoutItemName}>
                    {item.name}
                  </p>

                  <p className={UI_STYLES.checkoutItemQuantity}>
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className={UI_STYLES.checkoutItemPrice}>
                  Rs. {(item.price * item.quantity).toLocaleString("en-PK")}
                </p>
              </div>
            ))}

            <div className={UI_STYLES.cartSummaryTotal}>
              <span className={UI_STYLES.cartTotalLabel}>
                Total Price
              </span>

              <span className={UI_STYLES.cartTotalPrice}>
                Rs. {totalPrice.toLocaleString("en-PK")}
              </span>
            </div>

            <p className={UI_STYLES.checkoutPayment}>
              Payment Method: Cash on Delivery
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
