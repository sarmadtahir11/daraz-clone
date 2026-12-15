
import type { Order } from "@/types";
import { apiRequest } from "@/services/apiService";

export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export async function getOrders(): Promise<Order[]> {
  const data = await apiRequest<{
    success: boolean;
    orders: Order[];
  }>("/api/orders");

  return data.orders;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<void> {
  await apiRequest(
    `/api/orders?id=${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    }
  );
}
