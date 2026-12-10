
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";

// Get logged-in user's cart
export async function GET() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const cart = await db.collection("carts").findOne({
      userId: user.id,
    });

    if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
      return NextResponse.json({
        success: true,
        items: [],
      });
    }

    const productIds = cart.items.map(
      (item: { productId: ObjectId }) => item.productId
    );

    const products = await db
      .collection("products")
      .find({ _id: { $in: productIds } })
      .toArray();

    const items = cart.items
      .map((cartItem: { productId: ObjectId; quantity: number }) => {
        const product = products.find(
          (product) =>
            product._id.toString() === cartItem.productId.toString()
        );

        if (!product) return null;

        return {
          _id: product._id.toString(),
          name: product.name,
          price: Number(product.price),
          imageUrl: product.imageUrl || "",
          quantity: cartItem.quantity,
        };
      })
      .filter(Boolean);

    return NextResponse.json({
      success: true,
      items,
    });
  } catch (error) {
    console.error("Get cart error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load cart" },
      { status: 500 }
    );
  }
}

// Save or update logged-in user's cart
export async function PUT(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { items } = body;

    if (
      !Array.isArray(items) ||
      items.some(
        (item) =>
          !item ||
          typeof item._id !== "string" ||
          !ObjectId.isValid(item._id) ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 99
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid cart items" },
        { status: 400 }
      );
    }

    const productIds = items.map(
      (item) => new ObjectId(item._id)
    );

    if (new Set(items.map((item) => item._id)).size !== items.length) {
      return NextResponse.json(
        { success: false, message: "Duplicate cart products" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const products = await db
      .collection("products")
      .find({ _id: { $in: productIds } })
      .toArray();

    if (products.length !== items.length) {
      return NextResponse.json(
        { success: false, message: "One or more products were not found" },
        { status: 400 }
      );
    }

    const cartItems = items.map((item) => ({
      productId: new ObjectId(item._id),
      quantity: item.quantity,
    }));

    await db.collection("carts").updateOne(
      { userId: user.id },
      {
        $set: {
          items: cartItems,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: "Cart saved successfully",
    });
  } catch (error) {
    console.error("Save cart error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to save cart" },
      { status: 500 }
    );
  }
}
