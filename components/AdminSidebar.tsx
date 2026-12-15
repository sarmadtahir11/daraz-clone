
"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutUser } from "@/services/authService";

export default function AdminSidebar() {
  const pathname = usePathname();

  const [loggingOut, setLoggingOut] = useState(false);
  const [currentHash, setCurrentHash] = useState("");
  const [productsOpen, setProductsOpen] = useState(false);

  useEffect(() => {
    const updateHash = () => {
      const hash = window.location.hash;

      setCurrentHash(hash);

      if (hash === "#products" || hash === "#add-product") {
        setProductsOpen(true);
      }
    };

    updateHash();

    window.addEventListener("hashchange", updateHash);

    return () => {
      window.removeEventListener("hashchange", updateHash);
    };
  }, []);

  const linkClass = (active: boolean) =>
    `block w-full text-left px-4 py-3 rounded-lg transition ${
      active
        ? "bg-white text-orange-600 font-semibold"
        : "text-white hover:bg-orange-600"
    }`;

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logoutUser();
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  };

  return (
    <aside className="w-full md:w-64 shrink-0 bg-orange-500 text-white min-h-screen md:sticky md:top-0 md:h-screen p-5 flex flex-col">

      <h2 className="text-2xl font-bold mb-8 text-white">
        Daraz Admin
      </h2>

      <nav className="space-y-2 flex-1">

        <a
          href="/admin"
          className={linkClass(
            pathname === "/admin" && currentHash === ""
          )}
        >
          Dashboard
        </a>

        <button
          type="button"
          onClick={() => setProductsOpen(!productsOpen)}
          className="w-full text-left px-4 py-3 rounded-lg text-white hover:bg-orange-600"
        >
          Products {productsOpen ? "−" : "+"}
        </button>

        {productsOpen && (
          <div className="ml-4 space-y-1">
            <a
              href="/admin#products"
              className={linkClass(currentHash === "#products")}
            >
              All Products
            </a>

            <a
              href="/admin#add-product"
              className={linkClass(currentHash === "#add-product")}
            >
              Add Product
            </a>
          </div>
        )}

        <a
          href="/admin#orders"
          className={linkClass(currentHash === "#orders")}
        >
          Orders
        </a>

      </nav>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full text-left px-4 py-3 rounded-lg text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
        >
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>

    </aside>
  );
}
