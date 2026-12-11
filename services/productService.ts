
import type { Product, ProductFormData } from "@/types";
import { apiRequest } from "@/services/apiService";

export async function getProducts(): Promise<Product[]> {
  const data = await apiRequest<{ products: Product[] }>("/api/products");

  return data.products;
}

export async function addProduct(data: ProductFormData): Promise<void> {
  await apiRequest<unknown>("/api/products", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

export async function updateProduct(
  id: string,
  data: ProductFormData
): Promise<void> {
  await apiRequest<unknown>(`/api/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  await apiRequest<unknown>(`/api/products/${id}`, {
    method: "DELETE",
  });
}
