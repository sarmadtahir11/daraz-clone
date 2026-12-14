
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import type { OrderRequest } from "@/types";

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    const body: OrderRequest = await request.json();

    const { fullName, phone, address, city, items } = body;

    // Validate delivery information
    if (
      typeof fullName !== "string" || !fullName.trim() ||
      typeof phone !== "string" || !phone.trim() ||
      typeof address !== "string" || !address.trim() ||
      typeof city !== "string" || !city.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "All delivery fields are required" },
        { status: 400 }
      );
    }

    if (!/^03\d{9}$/.test(phone.trim())) {
      return NextResponse.json(
        { success: false, message: "Invalid phone number" },
        { status: 400 }
      );
    }

    // Validate cart items
    if (
      !Array.isArray(items) ||
      items.length === 0 ||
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

    // Prevent duplicate products
    const uniqueIds = new Set(items.map((item) => item._id));

    if (uniqueIds.size !== items.length) {
      return NextResponse.json(
        { success: false, message: "Duplicate cart products" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Get actual product prices from database
    const productIds = items.map(
      (item) => new ObjectId(item._id)
    );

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

    // Prepare order products
    const orderItems = items.map((item) => {
      const product = products.find(
        (product) => product._id.toString() === item._id
      );

      if (!product) {
        throw new Error("Product not found");
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Invalid product price");
      }

      return {
        productId: product._id,
        name: product.name,
        price,
        quantity: item.quantity,
        imageUrl: product.imageUrl || "",
      };
    });

    // Calculate total using database prices
    const totalPrice = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const customerDetails = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
    };

    // Save order in MongoDB
    const result = await db.collection("orders").insertOne({
      userId: user.id,
      customer: customerDetails,
      items: orderItems,
      totalPrice,
      paymentMethod: "Cash on Delivery",
      status: "Pending",
      createdAt: new Date(),
    });

    // Save all delivery details in customer profile
    await db.collection("users").updateOne(
      { _id: new ObjectId(user.id) },
      {
        $set: {
          name: customerDetails.fullName,
          phone: customerDetails.phone,
          address: customerDetails.address,
          city: customerDetails.city,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        orderId: result.insertedId.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Order placement error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to place order" },
      { status: 500 }
    );
  }
}
