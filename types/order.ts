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
