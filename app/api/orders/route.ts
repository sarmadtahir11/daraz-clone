
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import type { OrderRequest } from "@/types";

// Fetch all orders for admin dashboard
export async function GET() {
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

    const client = await clientPromise;
    const db = client.db();

    const orders = await db
      .collection("orders")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const formattedOrders = orders.map((order) => ({
      ...order,
      _id: order._id.toString(),
      userId: order.userId,
      items: order.items.map((item: {
        productId: ObjectId;
        name: string;
        price: number;
        quantity: number;
        imageUrl: string;
      }) => ({
        ...item,
        productId: item.productId.toString(),
      })),
      createdAt: new Date(order.createdAt).toISOString(),
    }));

    return NextResponse.json({
      success: true,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error("Fetch orders error:", error);

    return NextResponse.json(
      { success: false, message: "Could not fetch orders" },
      { status: 500 }
    );
  }
}

// Place customer order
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

    const uniqueIds = new Set(items.map((item) => item._id));

    if (uniqueIds.size !== items.length) {
      return NextResponse.json(
        { success: false, message: "Duplicate cart products" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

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

    const result = await db.collection("orders").insertOne({
      userId: user.id,
      customer: customerDetails,
      items: orderItems,
      totalPrice,
      paymentMethod: "Cash on Delivery",
      status: "Pending",
      createdAt: new Date(),
    });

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

// Update order status (Admin only)
export async function PATCH(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid order ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status } = body;

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(status)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid order status" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection("orders").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Order status updated successfully",
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return NextResponse.json(
      { success: false, message: "Could not update order status" },
      { status: 500 }
    );
  }
}
