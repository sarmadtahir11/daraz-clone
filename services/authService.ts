
import type { User } from "@/types";

export async function getCurrentUser(): Promise<User | null> {
  const response = await fetch("/api/auth/me");

  if (!response.ok) {
    return null;
  }

  const data = await response.json();

  if (!data.success) {
    return null;
  }

  return data.user;
}
