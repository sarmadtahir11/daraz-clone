
import type {
  User,
  LoginFormData,
  SignupFormData,
} from "@/types";

import { apiRequest } from "@/services/apiService";

type UserResponse = {
  success: boolean;
  user: User | null;
};

type LoginResponse = {
  success: boolean;
  message?: string;
  user: User;
};

type SignupResponse = {
  success: boolean;
  message?: string;
};

type LogoutResponse = {
  success: boolean;
  message?: string;
};

// Current logged-in user lana
export async function getCurrentUser(): Promise<User | null> {
  try {
    const data = await apiRequest<UserResponse>("/api/auth/me");

    if (!data.success) {
      return null;
    }

    return data.user;
  } catch {
    return null;
  }
}

// User login karna
export async function loginUser(formData: LoginFormData): Promise<User> {
  const data = await apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  if (!data.success) {
    throw new Error(data.message || "Login failed");
  }

  return data.user;
}

// New account create karna
export async function signupUser(formData: SignupFormData): Promise<void> {
  const data = await apiRequest<SignupResponse>("/api/auth/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  if (!data.success) {
    throw new Error(data.message || "Signup failed");
  }
}

// User logout karna
export async function logoutUser(): Promise<void> {
  const data = await apiRequest<LogoutResponse>("/api/auth/logout", {
    method: "POST",
  });

  if (!data.success) {
    throw new Error(data.message || "Logout failed");
  }
}
