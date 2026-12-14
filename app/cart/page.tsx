
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useCartStore } from "@/store/cartStore";
import Button from "@/components/Button";
import { getCurrentUser } from "@/services/authService";

import {
  UI_STYLES,
  LAYOUT_STYLES,
  BUTTON_STYLES,
} from "@/constants";

export default function CartPage() {
  const router = useRouter();

  const [authLoading, setAuthLoading] = useState(true);

  const items = useCartStore((state) => state.items);
  const loadCart = useCartStore((state) => state.loadCart);
  const isCartLoading = useCartStore((state) => state.isCartLoading);

  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const user = await getCurrentUser();

        if (!user) {
          router.replace("/login");
          return;
        }

        await loadCart();
      } catch (error) {
        console.error("Authentication error:", error);
        router.replace("/login");
      } finally {
        setAuthLoading(false);
      }
    };

    checkUser();
  }, [router, loadCart]);

  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  if (authLoading || isCartLoading) {
    return (
      <div className={UI_STYLES.loading}>
        <p className={UI_STYLES.mutedText}>Loading your cart...</p>
      </div>
    );
  }

  return (
    <div className={UI_STYLES.page}>
      <main className={LAYOUT_STYLES.cartMain}>

        {/* Cart Heading and Back Button */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">
            My Cart
          </h1>

          <Link
            href="/"
            className="text-sm font-medium text-gray-600 hover:text-orange-600"
          >
            ← Back to Products
          </Link>
        </div>

        {items.length === 0 ? (
          <div className={UI_STYLES.cartEmpty}>
            <h2 className={UI_STYLES.heading}>Your cart is empty</h2>

            <p className={UI_STYLES.mutedText}>
              Add some products to your cart first.
            </p>

            <Link href="/" className={BUTTON_STYLES.shopNow}>
              Shop Now
            </Link>
          </div>
        ) : (
          <div className={LAYOUT_STYLES.cartGrid}>
            <div className={LAYOUT_STYLES.cartProducts}>
              {items.map((item) => (
                <div key={item._id} className={UI_STYLES.cartItem}>
                  <div className={LAYOUT_STYLES.cartProductInfo}>
                    <div className={UI_STYLES.cartProductImage}>
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className={UI_STYLES.cartProductImageContent}
                        />
                      ) : (
                        <span className={UI_STYLES.placeholderIcon}>
                          🛍️
                        </span>
                      )}
                    </div>

                    <div>
                      <h2 className={UI_STYLES.cartProductName}>
                        {item.name}
                      </h2>

                      <p className={UI_STYLES.price}>
                        Rs. {item.price.toLocaleString("en-PK")}
                      </p>
                    </div>
                  </div>

                  <div className={UI_STYLES.cartQuantityControls}>
                    <Button
                      onClick={() => decreaseQuantity(item._id)}
                      className={LAYOUT_STYLES.cartQuantityButton}
                    >
                      -
                    </Button>

                    <span className={UI_STYLES.cartQuantity}>
                      {item.quantity}
                    </span>

                    <Button
                      onClick={() => increaseQuantity(item._id)}
                      className={LAYOUT_STYLES.cartQuantityButton}
                    >
                      +
                    </Button>
                  </div>

                  <div className={UI_STYLES.cartItemDetails}>
                    <p className={UI_STYLES.cartItemPrice}>
                      Rs.{" "}
                      {(item.price * item.quantity).toLocaleString("en-PK")}
                    </p>

                    <Button
                      onClick={() => removeFromCart(item._id)}
                      className={UI_STYLES.removeButton}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}

              <Button
                onClick={clearCart}
                className={UI_STYLES.clearCartButton}
              >
                Clear Cart
              </Button>
            </div>

            <div className={UI_STYLES.cartSummary}>
              <h2 className={LAYOUT_STYLES.cartSummaryTitle}>
                Order Summary
              </h2>

              <div className={UI_STYLES.cartSummaryRow}>
                <span>Total Items</span>
                <span>{totalItems}</span>
              </div>

              <div className={UI_STYLES.cartSummaryTotal}>
                <span className={UI_STYLES.cartTotalLabel}>
                  Total Price
                </span>

                <span className={UI_STYLES.cartTotalPrice}>
                  Rs. {totalPrice.toLocaleString("en-PK")}
                </span>
              </div>

              <Button
                onClick={() => router.push("/checkout")}
                className={BUTTON_STYLES.checkout}
              >
                Proceed to Checkout
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
