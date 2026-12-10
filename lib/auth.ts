
import bcrypt from "bcryptjs";
import * as jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

export interface AuthPayload {
  userId: string;
  email: string;
  role: "user" | "admin";
}

interface TokenPayload extends AuthPayload {
  tokenType: "access" | "refresh";
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

function getAccessTokenSecret(): string {
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!secret) {
    throw new Error("ACCESS_TOKEN_SECRET is missing from .env.local");
  }

  return secret;
}

function getRefreshTokenSecret(): string {
  const secret = process.env.REFRESH_TOKEN_SECRET;

  if (!secret) {
    throw new Error("REFRESH_TOKEN_SECRET is missing from .env.local");
  }

  return secret;
}

// Password hash karna
export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

// Password verify karna
export async function comparePassword(
  password: string,
  hashedPassword: string
) {
  return bcrypt.compare(password, hashedPassword);
}

// Access Token generate karna (15 minutes)
export function generateAccessToken(payload: AuthPayload) {
  return jwt.sign(
    { ...payload, tokenType: "access" },
    getAccessTokenSecret(),
    { expiresIn: "15m" }
  );
}

// Refresh Token generate karna (7 days)
export function generateRefreshToken(payload: AuthPayload) {
  return jwt.sign(
    { ...payload, tokenType: "refresh" },
    getRefreshTokenSecret(),
    { expiresIn: "7d" }
  );
}

// Token verify karne ka common function
function verifyJwt(
  token: string,
  secret: string,
  expectedType: "access" | "refresh"
): AuthPayload | null {
  try {
    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string") {
      return null;
    }

    const { userId, email, role, tokenType } = decoded;

    if (
      typeof userId !== "string" ||
      typeof email !== "string" ||
      (role !== "user" && role !== "admin") ||
      tokenType !== expectedType
    ) {
      return null;
    }

    return { userId, email, role };
  } catch {
    return null;
  }
}

// Access Token verify karna
export function verifyAccessToken(token: string): AuthPayload | null {
  return verifyJwt(token, getAccessTokenSecret(), "access");
}

// Refresh Token verify karna
export function verifyRefreshToken(token: string): AuthPayload | null {
  return verifyJwt(token, getRefreshTokenSecret(), "refresh");
}

// Currently logged-in user get karna
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  if (!token) {
    return null;
  }

  const payload = verifyAccessToken(token);

  if (!payload || !ObjectId.isValid(payload.userId)) {
    return null;
  }

  const client = await clientPromise;
  const db = client.db();

  const user = await db.collection("users").findOne(
    { _id: new ObjectId(payload.userId) },
    { projection: { password: 0 } }
  );

  if (!user || (user.role !== "user" && user.role !== "admin")) {
    return null;
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
