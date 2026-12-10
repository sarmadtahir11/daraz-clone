
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import type { Product, User } from "@/types";
import Button from "@/components/Button";
import { getProducts } from "@/services/productService";
import { getCurrentUser } from "@/services/authService";

import {
  UI_STYLES,
  LAYOUT_STYLES,
  BUTTON_STYLES,
} from "@/constants";

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const addToCart = useCartStore((state) => state.addToCart);
  const loadCart = useCartStore((state) => state.loadCart);
  const cartItems = useCartStore((state) => state.items);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Products fetch karna
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error("Products fetch error:", error);
        setError("Could not load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Logged-in user check aur cart load karna
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await getCurrentUser();

        if (currentUser) {
          setUser(currentUser);
          await loadCart();
        } else {
          setUser(null);
          useCartStore.setState({ items: [] });
        }
      } catch (error) {
        console.error("User fetch error:", error);
        setUser(null);
        useCartStore.setState({ items: [] });
      } finally {
        setAuthLoading(false);
      }
    };

    fetchUser();
  }, [loadCart]);

  // Logout function
  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setUser(null);
        useCartStore.setState({ items: [] });
      }
    } catch (error) {
      console.error("Logout error:", error);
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
      {/* Header */}
      <header className={LAYOUT_STYLES.header}>
        <div className={LAYOUT_STYLES.headerInner}>
          <h1 className={LAYOUT_STYLES.logo}>Daraz</h1>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={LAYOUT_STYLES.search}
          />

          <div className={LAYOUT_STYLES.navLinks}>
            {!authLoading &&
              (user ? (
                <>
                  <span>Hi, {user.name}</span>

                  <Button
                    onClick={handleLogout}
                    className={LAYOUT_STYLES.navLink}
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={LAYOUT_STYLES.navLink}
                  >
                    Login
                  </Link>

                  <Link
                    href="/signup"
                    className={LAYOUT_STYLES.navLink}
                  >
                    Sign Up
                  </Link>
                </>
              ))}

            <Link
              href="/cart"
              className={LAYOUT_STYLES.navLink}
            >
              🛒 Cart ({cartCount})
            </Link>
          </div>
        </div>
      </header>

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

          <Button
            onClick={() => setSelectedCategory("All")}
            className={`${BUTTON_STYLES.link} ${LAYOUT_STYLES.showAllButton}`}
          >
            Show All Products
          </Button>
        </section>

        {/* Products */}
        <section className={UI_STYLES.section}>
          <h2 className={UI_STYLES.heading}>
            Featured Products
          </h2>

          {loading ? (
            <p className={UI_STYLES.mutedText}>
              Loading products...
            </p>
          ) : error ? (
            <p className={UI_STYLES.errorText}>
              {error}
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
                        onClick={() => {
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
                        }}
                        className={BUTTON_STYLES.addToCart}
                      >
                        Add to Cart
                      </Button>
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

      {/* Footer */}
      <footer className={UI_STYLES.footer}>
        Daraz Clone
      </footer>
    </div>
  );
}
