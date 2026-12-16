
"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import Button from "@/components/Button";
import { getCurrentUser } from "@/services/authService";
import { getProducts } from "@/services/productService";

import {
  UI_STYLES,
  LAYOUT_STYLES,
  BUTTON_STYLES,
} from "@/constants";

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const addToCart = useCartStore((state) => state.addToCart);

  // Success message ko 2 seconds baad hide karna
  useEffect(() => {
    if (!addedProductId) return;

    const timer = setTimeout(() => {
      setAddedProductId(null);
    }, 2000);

    return () => clearTimeout(timer);
  }, [addedProductId]);

  const {
    data: products = [],
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  // Add to Cart function
  const handleAddToCart = async (
    product: (typeof products)[number]
  ) => {
    try {
      const user = await getCurrentUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      addToCart({
        _id: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
      });

      setAddedProductId(product._id);
    } catch (error) {
      console.error("Add to cart error:", error);
    }
  };

  // Search aur category filter
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  return (
    <div className={UI_STYLES.page}>
      <main className={LAYOUT_STYLES.main}>
        {/* Hero Section */}
        <section className={LAYOUT_STYLES.hero}>
          <h2 className={LAYOUT_STYLES.heroTitle}>
            Welcome to Daraz!
          </h2>

          <p className={LAYOUT_STYLES.heroText}>
            Discover amazing products at great prices.
          </p>

          <Button
            onClick={() => {
              window.location.href = "/login";
            }}
            className={`${BUTTON_STYLES.primary} ${LAYOUT_STYLES.heroButton}`}
          >
            Shop Now
          </Button>
        </section>

        {/* Categories */}
        <section className={UI_STYLES.section}>
          <h2 className={UI_STYLES.heading}>
            Categories
          </h2>

          <div className={LAYOUT_STYLES.categoryGrid}>
            {["Electronics", "Fashion"].map((category) => (
              <Button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={
                  selectedCategory === category
                    ? BUTTON_STYLES.categoryActive
                    : BUTTON_STYLES.categoryInactive
                }
              >
                {category}
              </Button>
            ))}
          </div>

          {/* Show All Products Button */}
          <Button
            onClick={() => setSelectedCategory("All")}
            className={`${BUTTON_STYLES.link} ${LAYOUT_STYLES.showAllButton}`}
          >
            Show All Products
          </Button>
        </section>

        {/* Search Bar */}
        <div className="w-full px-4 py-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="block w-full max-w-xl mx-auto border-2 border-gray-400 rounded-lg px-4 py-3 bg-white text-black"
          />
        </div>

        {/* Products */}
        <section className={UI_STYLES.section}>
          <h2 className={UI_STYLES.heading}>
            All Products
          </h2>

          {loading ? (
            <p className={UI_STYLES.mutedText}>
              Loading products...
            </p>
          ) : error ? (
            <p className={UI_STYLES.errorText}>
              Could not load products.
            </p>
          ) : (
            <div className={LAYOUT_STYLES.productsGrid}>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <div
                    key={product._id}
                    className={UI_STYLES.card}
                  >
                    <Link href={`/products/${product._id}`}>
                      <div className={UI_STYLES.productImage}>
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className={UI_STYLES.productImageContent}
                          />
                        ) : (
                          <span className={UI_STYLES.placeholderIcon}>
                            🛍️
                          </span>
                        )}
                      </div>
                    </Link>

                    <div className={UI_STYLES.productContent}>
                      <Link href={`/products/${product._id}`}>
                        <h3 className={UI_STYLES.productName}>
                          {product.name}
                        </h3>

                        <p className={UI_STYLES.price}>
                          Rs. {product.price.toLocaleString("en-PK")}
                        </p>

                        <p className={UI_STYLES.category}>
                          {product.category}
                        </p>
                      </Link>

                      <Button
                        onClick={() => handleAddToCart(product)}
                        className={BUTTON_STYLES.addToCart}
                      >
                        Add to Cart
                      </Button>

                      {addedProductId === product._id && (
                        <p className="text-green-600 text-sm mt-2">
                          ✓ Added to cart successfully!
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className={UI_STYLES.emptyText}>
                  No products found.
                </p>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className={UI_STYLES.footer}>
        Daraz Clone
      </footer>
    </div>
  );
}
