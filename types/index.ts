
import type { UseFormRegisterReturn } from "react-hook-form";

export interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
  imageUrl?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export interface ProductFormData {
  name: string;
  price: number;
  category: string;
  description: string;
  imageUrl?: string;
}

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  address: string;
  city: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  name: string;
  email: string;
  password: string;
}

export interface OrderRequest {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  items: {
    _id: string;
    quantity: number;
  }[];
}

export interface CartItem {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface CartStore {
  items: CartItem[];
  isCartLoading: boolean;
  addToCart: (product: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  increaseQuantity: (id: string) => void;
  decreaseQuantity: (id: string) => void;
  clearCart: () => void;
  loadCart: () => Promise<void>;
  saveCart: (items: CartItem[]) => Promise<void>;
}

export interface AuthPayload {
  userId: string;
  email: string;
  role: "user" | "admin";
}

export interface TokenPayload extends AuthPayload {
  tokenType: "access" | "refresh";
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export interface ButtonProps {
  children: React.ReactNode;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export interface InputProps {
  label: string;
  type?: "text" | "email" | "password" | "tel" | "number" | "url";
  placeholder: string;
  registration: UseFormRegisterReturn;
  error?: string;
}

export interface TextareaProps {
  label: string;
  placeholder: string;
  registration: UseFormRegisterReturn;
  error?: string;
  rows?: number;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
}