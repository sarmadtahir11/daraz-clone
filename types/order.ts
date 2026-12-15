
export interface OrderRequest {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  items: {
    _id: string;
    quantity: number;
  }[];
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface OrderCustomer {
  fullName: string;
  phone: string;
  address: string;
  city: string;
}

export interface Order {
  _id: string;
  userId: string;
  customer: OrderCustomer;
  items: OrderItem[];
  totalPrice: number;
  paymentMethod: string;
  status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  createdAt: string;
}
