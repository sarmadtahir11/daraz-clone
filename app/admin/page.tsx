
"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Product, ProductFormData } from "@/types";
import Button from "@/components/Button";
import Input, { Textarea } from "@/components/Input";
import Form from "@/components/Form";
import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from "@/services/productService";
import { logoutUser } from "@/services/authService";
import {
  UI_STYLES,
  LAYOUT_STYLES,
  BUTTON_STYLES,
} from "@/constants";

export default function AdminPage() {
  const queryClient = useQueryClient();

  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const resetForm = useRef<((data?: ProductFormData) => void) | null>(null);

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

      if (editingId) {
        await updateProduct(editingId, data);
      } else {
        await addProduct(data);
      }

      return { isEditing };
    },

    onSuccess: async ({ isEditing }) => {
      setMessage(
        isEditing
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      setEditingId(null);
      resetForm.current?.();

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
      await deleteProduct(id);
      return id;
    },

    onSuccess: async (id) => {
      if (editingId === id) {
        setEditingId(null);
        resetForm.current?.();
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

  // Admin logout
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      await logoutUser();

      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);

      setMessage(
        error instanceof Error ? error.message : "Logout failed"
      );

      setIsLoggingOut(false);
    }
  };

  // Product submit karna
  const onSubmit = (data: ProductFormData) => {
    setMessage("");
    productMutation.mutate(data);
  };

  // Product edit karna
  const editProduct = (product: Product) => {
    setEditingId(product._id);

    resetForm.current?.({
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

  // Editing cancel karna
  const cancelEdit = () => {
    setEditingId(null);
    resetForm.current?.();
    setMessage("");
  };

  // Product delete karna
  const handleDeleteProduct = (id: string) => {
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

          <Form<ProductFormData>
            onSubmit={onSubmit}
            className={LAYOUT_STYLES.adminForm}
            onFormReady={(reset) => {
              resetForm.current = reset;
            }}
          >
            {({ register, errors }) => (
              <>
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
              </>
            )}
          </Form>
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
                      onClick={() => handleDeleteProduct(product._id)}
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
