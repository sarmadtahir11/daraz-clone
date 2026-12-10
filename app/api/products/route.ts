
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();

    const products = await db.collection("products").find({}).toArray();

    return NextResponse.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Fetch products error:", error);

    return NextResponse.json(
      { success: false, message: "Could not fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    // Check admin authorization
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Admin access required" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, price, category, description, imageUrl } = body;

    if (
      typeof name !== "string" || !name.trim() ||
      typeof price !== "number" || !Number.isFinite(price) || price <= 0 ||
      typeof category !== "string" || !category.trim() ||
      typeof description !== "string" || !description.trim() ||
      (imageUrl !== undefined && typeof imageUrl !== "string")
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide valid product details" },
        { status: 400 }
      );
    }

    // Validate image URL
    const image = imageUrl?.trim() || "";

    if (image) {
      try {
        const url = new URL(image);

        if (url.protocol !== "http:" && url.protocol !== "https:") {
          throw new Error("Invalid image URL");
        }
      } catch {
        return NextResponse.json(
          { success: false, message: "Please provide a valid image URL" },
          { status: 400 }
        );
      }
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection("products").insertOne({
      name: name.trim(),
      price,
      category: category.trim(),
      description: description.trim(),
      imageUrl: image,
      createdAt: new Date(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product added successfully",
        productId: result.insertedId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add product error:", error);

    return NextResponse.json(
      { success: false, message: "Product could not be saved" },
      { status: 500 }
    );
  }
}
