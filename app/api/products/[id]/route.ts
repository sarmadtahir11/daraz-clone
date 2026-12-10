
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// Product update
export async function PUT(
  request: Request,
  { params }: RouteContext
) {
  try {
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

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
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

    const result = await db.collection("products").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          name: name.trim(),
          price,
          category: category.trim(),
          description: description.trim(),
          imageUrl: image,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
    });
  } catch (error) {
    console.error("Update product error:", error);

    return NextResponse.json(
      { success: false, message: "Product could not be updated" },
      { status: 500 }
    );
  }
}

// Product delete
export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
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

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection("products").deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return NextResponse.json(
      { success: false, message: "Product could not be deleted" },
      { status: 500 }
    );
  }
}
