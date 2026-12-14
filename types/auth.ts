import type { AuthenticatedUser } from "./user";

export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  name: string;
  email: string;
  password: string;
}

export interface AuthPayload {
  userId: string;
  email: string;
  role: "user" | "admin";
}

export interface TokenPayload extends AuthPayload {
  tokenType: "access" | "refresh";
}
