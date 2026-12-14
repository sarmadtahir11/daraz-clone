
"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import { getCurrentUser, logoutUser } from "@/services/authService";
import type { User } from "@/types";
import Button from "@/components/Button";
import { LAYOUT_STYLES } from "@/constants";

function Navbar() {
  const pathname = usePathname();

  const isAuthPage =
    pathname === "/login" || pathname === "/signup";

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const loadCart = useCartStore((state) => state.loadCart);
  const cartItems = useCartStore((state) => state.items);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const isAdminPage = pathname.startsWith("/admin");
  const isAdmin = isAdminPage || user?.role === "admin";

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();

      if (currentUser) {
        setUser(currentUser);

        if (currentUser.role !== "admin") {
          await loadCart();
        } else {
          useCartStore.setState({ items: [] });
        }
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
  }, [loadCart]);

  useEffect(() => {
    refreshUser();

    window.addEventListener("auth-changed", refreshUser);

    return () => {
      window.removeEventListener("auth-changed", refreshUser);
    };
  }, [refreshUser]);

  const handleLogout = async () => {
    try {
      await logoutUser();

      setUser(null);
      useCartStore.setState({ items: [] });

      window.dispatchEvent(new Event("auth-changed"));
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header className={LAYOUT_STYLES.header}>
      <div className={LAYOUT_STYLES.headerInner}>
        <Link href="/" className={LAYOUT_STYLES.logo}>
          Daraz
        </Link>

        {!isAuthPage && !authLoading && (
          <div className={LAYOUT_STYLES.navLinks}>
            {user ? (
              <>
                <span>Hi, {user.name}</span>

                {!isAdmin && (
                  <>
                    <Button
                      onClick={handleLogout}
                      className={LAYOUT_STYLES.navLink}
                    >
                      Logout
                    </Button>

                    <Link
                      href="/cart"
                      className={LAYOUT_STYLES.navLink}
                    >
                      🛒 Cart ({cartCount})
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                {!isAdminPage && (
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

                    <Link
                      href="/cart"
                      className={LAYOUT_STYLES.navLink}
                    >
                      🛒 Cart ({cartCount})
                    </Link>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <Suspense
        fallback={
          <header className={LAYOUT_STYLES.header}>
            <div className={LAYOUT_STYLES.headerInner}>
              <Link href="/" className={LAYOUT_STYLES.logo}>
                Daraz
              </Link>
            </div>
          </header>
        }
      >
        <Navbar />
      </Suspense>

      {children}
    </QueryClientProvider>
  );
}
