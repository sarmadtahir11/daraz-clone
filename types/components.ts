import type { UseFormRegisterReturn } from "react-hook-form";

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
