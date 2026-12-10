
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
  imageUrl?: string;
}

interface ProductFormData {
  name: string;
  price: number;
  category: string;
  description: string;
  imageUrl?: string;
}

export default function AdminPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>();

  // Products fetch karna
  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/products");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not load products");
      }

      setProducts(result.products);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not load products"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Logout function
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Logout failed");
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setMessage(
        error instanceof Error ? error.message : "Logout failed"
      );
      setIsLoggingOut(false);
    }
  };

  // Add / Update product
  const onSubmit = async (data: ProductFormData) => {
    try {
      setIsSubmitting(true);
      setMessage("");

      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing ? `/api/products/${editingId}` : "/api/products",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Operation failed");
      }

      setMessage(
        isEditing
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      reset();
      setEditingId(null);

      await fetchProducts();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit product
  const editProduct = (product: Product) => {
    setEditingId(product._id);

    reset({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description || "",
      imageUrl: product.imageUrl || "",
    });

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    reset();
    setMessage("");
  };

  // Delete product
  const deleteProduct = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setMessage("");

      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Product could not be deleted");
      }

      if (editingId === id) {
        cancelEdit();
      }

      setMessage("Product deleted successfully!");

      await fetchProducts();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-5xl">

        {/* Admin Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>

            <p className="text-gray-600">
              Manage your store products
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="rounded-lg bg-red-500 px-5 py-3 font-semibold text-white hover:bg-red-600 disabled:opacity-50"
          >
            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>

        {/* Add / Edit Product Form */}
        <div className="mb-10 rounded-xl bg-white p-6 shadow">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

            {/* Product Name */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Product Name
              </label>

              <input
                {...register("name", {
                  required: "Product name is required",
                })}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
                placeholder="Enter product name"
              />

              {errors.name && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Price */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Price
              </label>

              <input
                type="number"
                {...register("price", {
                  required: "Price is required",
                  valueAsNumber: true,
                  min: {
                    value: 1,
                    message: "Price must be greater than 0",
                  },
                })}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
                placeholder="Enter product price"
              />

              {errors.price && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.price.message}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Category
              </label>

              <input
                {...register("category", {
                  required: "Category is required",
                })}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
                placeholder="e.g. Electronics"
              />

              {errors.category && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.category.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                rows={4}
                {...register("description", {
                  required: "Description is required",
                })}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
                placeholder="Enter product description"
              />

              {errors.description && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Image URL */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Image URL
              </label>

              <input
                type="url"
                {...register("imageUrl")}
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
                placeholder="Paste product image URL"
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
              >
                {isSubmitting
                  ? "Please wait..."
                  : editingId
                    ? "Update Product"
                    : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-lg bg-gray-500 px-6 py-3 font-semibold text-white hover:bg-gray-600"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Success / Error Message */}
        {message && (
          <p className="mb-5 rounded-lg bg-white p-4 text-sm font-medium text-gray-700">
            {message}
          </p>
        )}

        {/* Products List */}
        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-6 text-xl font-semibold text-gray-900">
            Manage Products ({products.length})
          </h2>

          {isLoading ? (
            <p className="text-gray-600">Loading products...</p>
          ) : products.length === 0 ? (
            <p className="text-gray-600">No products found.</p>
          ) : (
            <div className="space-y-4">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    {product.imageUrl && (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-16 w-16 rounded-lg object-contain"
                      />
                    )}

                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {product.name}
                      </h3>

                      <p className="text-sm text-gray-600">
                        {product.category}
                      </p>

                      <p className="font-medium text-orange-600">
                        Rs. {product.price.toLocaleString("en-PK")}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => editProduct(product)}
                      className="rounded-lg bg-blue-500 px-5 py-2 font-medium text-white hover:bg-blue-600"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteProduct(product._id)}
                      disabled={deletingId === product._id}
                      className="rounded-lg bg-red-500 px-5 py-2 font-medium text-white hover:bg-red-600 disabled:opacity-50"
                    >
                      {deletingId === product._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
