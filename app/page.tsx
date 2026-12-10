
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  imageUrl?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const addToCart = useCartStore((state) => state.addToCart);
  const cartItems = useCartStore((state) => state.items);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Products fetch karna
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();
        setProducts(data.products);
      } catch (error) {
        console.error("Products fetch error:", error);
        setError("Could not load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Logged-in user check karna
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();

        if (response.ok && data.success) {
          setUser(data.user);
        }
      } catch (error) {
        console.error("User fetch error:", error);
      } finally {
        setAuthLoading(false);
      }
    };

    fetchUser();
  }, []);

  // Logout function
  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setUser(null);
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
    <div className="min-h-screen bg-gray-100 text-gray-800">

      {/* Header */}
      <header className="bg-orange-500 px-6 py-4 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">

          <h1 className="text-3xl font-bold">Daraz</h1>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md bg-white px-4 py-3 text-gray-800 outline-none md:w-1/2"
          />

          <div className="flex items-center gap-5 font-medium">

            {!authLoading && (
              user ? (
                <>
                  <span>Hi, {user.name}</span>

                  <button
                    onClick={handleLogout}
                    className="hover:text-orange-100"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="hover:text-orange-100">
                    Login
                  </Link>

                  <Link href="/signup" className="hover:text-orange-100">
                    Sign Up
                  </Link>
                </>
              )
            )}

            <Link href="/cart" className="hover:text-orange-100">
              🛒 Cart ({cartCount})
            </Link>

          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">

        {/* Hero Section */}
        <section className="rounded-xl bg-orange-100 px-8 py-12">
          <h2 className="text-3xl font-bold text-orange-600">
            Welcome to Daraz!
          </h2>

          <p className="mt-3 text-gray-600">
            Discover amazing products at great prices.
          </p>

          <button
            onClick={() => {
              window.location.href = "/login";
            }}
            className="mt-6 rounded-md bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
          >
            Shop Now
          </button>
        </section>

        {/* Categories */}
        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-bold">Categories</h2>

          <div className="grid grid-cols-2 gap-4">
            {["Electronics", "Fashion"].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg p-5 text-center font-medium shadow-sm ${
                  selectedCategory === category
                    ? "bg-orange-500 text-white"
                    : "bg-white text-gray-800"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <button
            onClick={() => setSelectedCategory("All")}
            className="mt-4 text-sm font-medium text-orange-600 hover:underline"
          >
            Show All Products
          </button>
        </section>

        {/* Products */}
        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-bold">
            Featured Products
          </h2>

          {loading ? (
            <p className="text-gray-600">Loading products...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-6">

              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <div
                    key={product._id}
                    className="overflow-hidden rounded-lg bg-white shadow-sm transition hover:shadow-md"
                  >
                    <Link href={`/products/${product._id}`}>
                      <div className="flex h-36 items-center justify-center bg-gray-100">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-6xl">🛍️</span>
                        )}
                      </div>
                    </Link>

                    <div className="p-3">
                      <Link href={`/products/${product._id}`}>
                        <h3 className="font-medium">
                          {product.name}
                        </h3>

                        <p className="mt-2 font-bold text-orange-600">
                          Rs. {product.price.toLocaleString("en-PK")}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {product.category}
                        </p>
                      </Link>

                      
<button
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
  className="mt-3 w-full rounded bg-orange-500 py-2 text-sm text-white hover:bg-orange-600"
>
  Add to Cart
</button>

                    </div>
                  </div>
                ))
              ) : (
                <p className="col-span-full text-gray-600">
                  No products found.
                </p>
              )}

            </div>
          )}
        </section>

      </main>

      {/* Footer */}
      <footer className="mt-12 bg-gray-800 px-6 py-6 text-center text-white">
        Daraz Clone
      </footer>

    </div>
  );
}
