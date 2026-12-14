
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { getCurrentUser } from "@/services/authService";
import { UI_STYLES, BUTTON_STYLES } from "@/constants";

type Product = {
  _id: string;
  name: string;
  price: number;
  category?: string;
  description?: string;
  imageUrl?: string;
};

export default function ProductDetails() {
  const router = useRouter();
  const addToCart = useCartStore((state) => state.addToCart);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [cartQuantity, setCartQuantity] = useState(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const id = window.location.pathname.split("/").pop();

    const fetchProduct = async () => {
      try {
        const response = await fetch("/api/products");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Failed to load product");
        }

        const foundProduct = data.products.find(
          (item: Product) => String(item._id) === id
        );

        if (!foundProduct) {
          setError("Product not found.");
        } else {
          setProduct(foundProduct);
        }
      } catch (error) {
        console.error(error);
        setError("Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const increaseSelectedQuantity = () => {
    setQuantity((current) => Math.min(current + 1, 99));
  };

  const decreaseSelectedQuantity = () => {
    setQuantity((current) => Math.max(current - 1, 1));
  };

  const handleAddToCart = async () => {
    if (!product) return;

    try {
      const user = await getCurrentUser();

      if (!user) {
        router.push("/login");
        return;
      }

      for (let i = 0; i < quantity; i++) {
        addToCart({
          _id: product._id,
          name: product.name,
          price: Number(product.price),
          imageUrl: product.imageUrl,
        });
      }

      const updatedItem = useCartStore
        .getState()
        .items.find((item) => item._id === product._id);

      setCartQuantity(updatedItem?.quantity ?? 0);
      setAdded(true);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        setAdded(false);
      }, 2000);
    } catch (error) {
      console.error(error);
    }
  };

  const handleViewCart = () => {
    router.push("/cart");
  };

  const totalPrice = product
    ? Number(product.price) * quantity
    : 0;

  if (loading) {
    return (
      <div className={UI_STYLES.productDetailsError}>
        Loading...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className={UI_STYLES.productDetailsError}>
        {error || "Product not found."}
      </div>
    );
  }

  return (
    <main className={UI_STYLES.productDetailsPage}>
      <div className={UI_STYLES.productDetailsContainer}>

        {/* Back Button - Above Product Image and Details */}
        <button
          onClick={() => router.push("/")}
          className="col-span-full mb-4 w-fit text-sm font-medium text-gray-600 hover:text-orange-600"
        >
          ← Back to Home
        </button>

        <div className={UI_STYLES.productDetailsImage}>
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className={UI_STYLES.productDetailsImageContent}
            />
          ) : (
            <div className={UI_STYLES.productDetailsPlaceholder}>
              No Image
            </div>
          )}
        </div>

        <div className={UI_STYLES.productDetailsInfo}>
          <h1 className={UI_STYLES.productDetailsTitle}>
            {product.name}
          </h1>

          <p className={UI_STYLES.productDetailsPrice}>
            Rs. {Number(product.price).toLocaleString("en-PK")}
          </p>

          {product.category && (
            <p className={UI_STYLES.productDetailsCategory}>
              Category: {product.category}
            </p>
          )}

          <p className={UI_STYLES.productDetailsDescription}>
            {product.description}
          </p>

          {/* Quantity Selector */}
          <div className="mt-6 flex items-center gap-4">
            <span className="font-medium text-gray-600">
              Quantity
            </span>

            <div className="flex items-center gap-3">
              <button
                onClick={decreaseSelectedQuantity}
                disabled={quantity <= 1}
                className="flex h-10 w-10 items-center justify-center bg-gray-100 text-xl text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                −
              </button>

              <span className="min-w-8 text-center font-medium">
                {quantity}
              </span>

              <button
                onClick={increaseSelectedQuantity}
                disabled={quantity >= 99}
                className="flex h-10 w-10 items-center justify-center bg-gray-100 text-xl text-gray-700 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          {/* Total Price */}
          <div className="mt-5">
            <p className="text-gray-600">Total Price:</p>

            <p className="text-2xl font-bold text-orange-600">
              Rs. {totalPrice.toLocaleString("en-PK")}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={handleAddToCart}
              className={BUTTON_STYLES.addToCart}
            >
              Add to Cart
            </button>

            <button
              onClick={handleViewCart}
              className={BUTTON_STYLES.addToCart}
            >
              View Cart
            </button>
          </div>

          {added && (
            <p className="mt-3 font-medium text-green-600">
              ✓ Added to Cart! Total Quantity: {cartQuantity}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
