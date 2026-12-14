
import { NextResponse, NextRequest } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { verifyAccessToken } from "@/lib/auth";

export const instant = false;

export async function GET(request: NextRequest) {
  // Keep this outside try/catch.
  // Next.js uses this request API to opt out of prerendering.
  const token = request.cookies.get("accessToken")?.value;

  try {
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Not logged in" },
        { status: 401 }
      );
    }

    const payload = verifyAccessToken(token);

    if (!payload || !ObjectId.isValid(payload.userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired access token" },
        { status: 401 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const user = await db.collection("users").findOne(
      { _id: new ObjectId(payload.userId) },
      { projection: { password: 0 } }
    );

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);

    return NextResponse.json(
      { success: false, message: "Could not get user information" },
      { status: 500 }
    );
  }
}
