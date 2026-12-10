
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import type { Product, ProductFormData } from "@/types";
import Button from "@/components/Button";
import Input, { Textarea } from "@/components/Input";
import { getProducts } from "@/services/productService";

import {
  UI_STYLES,
  LAYOUT_STYLES,
  BUTTON_STYLES,
} from "@/constants";

export default function AdminPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>();

  // Products fetch karna
  const {
    data: products = [],
    isLoading,
    error: productsError,
  } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  // Add aur Update product
  const productMutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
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

      return { isEditing };
    },

    onSuccess: async ({ isEditing }) => {
      setMessage(
        isEditing
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      reset();
      setEditingId(null);

      await queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },

    onError: (error) => {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    },
  });

  // Delete product
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Product could not be deleted"
        );
      }

      return id;
    },

    onSuccess: async (id) => {
      if (editingId === id) {
        setEditingId(null);
        reset();
      }

      setMessage("Product deleted successfully!");

      await queryClient.invalidateQueries({
        queryKey: ["products"],
      });
    },

    onError: (error) => {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    },
  });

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

  const onSubmit = (data: ProductFormData) => {
    setMessage("");
    productMutation.mutate(data);
  };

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

  const cancelEdit = () => {
    setEditingId(null);
    reset();
    setMessage("");
  };

  const deleteProduct = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setMessage("");
    deleteMutation.mutate(id);
  };

  return (
    <main className={UI_STYLES.adminPage}>
      <div className={UI_STYLES.adminContainer}>
        <div className={LAYOUT_STYLES.adminHeader}>
          <div>
            <h1 className={LAYOUT_STYLES.adminTitle}>
              Admin Dashboard
            </h1>

            <p className={LAYOUT_STYLES.adminSubtitle}>
              Manage your store products
            </p>
          </div>

          <Button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={BUTTON_STYLES.adminLogout}
          >
            {isLoggingOut ? "Logging out..." : "Logout"}
          </Button>
        </div>

        <div className={UI_STYLES.adminFormCard}>
          <h2 className={LAYOUT_STYLES.adminSectionTitle}>
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className={LAYOUT_STYLES.adminForm}
          >
            <Input
              label="Product Name"
              placeholder="Enter product name"
              registration={register("name", {
                required: "Product name is required",
              })}
              error={errors.name?.message}
            />

            <Input
              label="Price"
              type="number"
              placeholder="Enter product price"
              registration={register("price", {
                required: "Price is required",
                valueAsNumber: true,
                min: {
                  value: 1,
                  message: "Price must be greater than 0",
                },
              })}
              error={errors.price?.message}
            />

            <Input
              label="Category"
              placeholder="e.g. Electronics"
              registration={register("category", {
                required: "Category is required",
              })}
              error={errors.category?.message}
            />

            <Textarea
              label="Description"
              placeholder="Enter product description"
              registration={register("description", {
                required: "Description is required",
              })}
              error={errors.description?.message}
              rows={4}
            />

            <Input
              label="Image URL"
              type="url"
              placeholder="Paste product image URL"
              registration={register("imageUrl")}
            />

            <div className={LAYOUT_STYLES.adminFormActions}>
              <Button
                type="submit"
                disabled={productMutation.isPending}
                className={BUTTON_STYLES.adminSubmit}
              >
                {productMutation.isPending
                  ? "Please wait..."
                  : editingId
                    ? "Update Product"
                    : "Add Product"}
              </Button>

              {editingId && (
                <Button
                  type="button"
                  onClick={cancelEdit}
                  className={BUTTON_STYLES.adminCancel}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </div>

        {message && (
          <p className={UI_STYLES.adminMessage}>
            {message}
          </p>
        )}

        <div className={UI_STYLES.adminListCard}>
          <h2 className={LAYOUT_STYLES.adminSectionTitle}>
            Manage Products ({products.length})
          </h2>

          {isLoading ? (
            <p className={UI_STYLES.adminLoading}>
              Loading products...
            </p>
          ) : productsError ? (
            <p className={UI_STYLES.adminEmpty}>
              Could not load products.
            </p>
          ) : products.length === 0 ? (
            <p className={UI_STYLES.adminEmpty}>
              No products found.
            </p>
          ) : (
            <div className={LAYOUT_STYLES.adminForm}>
              {products.map((product) => (
                <div
                  key={product._id}
                  className={UI_STYLES.adminProduct}
                >
                  <div className={UI_STYLES.adminProductInfo}>
                    {product.imageUrl && (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className={UI_STYLES.adminProductImage}
                      />
                    )}

                    <div>
                      <h3 className={UI_STYLES.adminProductName}>
                        {product.name}
                      </h3>

                      <p className={UI_STYLES.adminProductCategory}>
                        {product.category}
                      </p>

                      <p className={UI_STYLES.adminProductPrice}>
                        Rs. {product.price.toLocaleString("en-PK")}
                      </p>
                    </div>
                  </div>

                  <div className={UI_STYLES.adminActions}>
                    <Button
                      type="button"
                      onClick={() => editProduct(product)}
                      className={BUTTON_STYLES.adminEdit}
                    >
                      Edit
                    </Button>

                    <Button
                      type="button"
                      onClick={() => deleteProduct(product._id)}
                      disabled={deleteMutation.isPending}
                      className={BUTTON_STYLES.adminDelete}
                    >
                      {deleteMutation.isPending
                        ? "Deleting..."
                        : "Delete"}
                    </Button>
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
