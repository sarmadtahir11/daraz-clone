
"use client";

import { useEffect, useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from "@/services/productService";

import {
  getOrders,
  updateOrderStatus,
  type OrderStatus,
} from "@/services/orderService";

import type { Product, ProductFormData, Order } from "@/types";

import {
  UI_STYLES,
  LAYOUT_STYLES,
} from "@/constants";

type AdminSection = "dashboard" | "products" | "add-product" | "orders";

const emptyForm: ProductFormData = {
  name: "",
  price: 0,
  category: "",
  description: "",
  imageUrl: "",
};

export default function AdminPage() {
  const [section, setSection] = useState<AdminSection>("dashboard");
  const [formData, setFormData] = useState<ProductFormData>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  // URL ke mutabiq section open karna
  useEffect(() => {
    const updateSection = () => {
      const hash = window.location.hash.replace("#", "");

      if (
        hash === "products" ||
        hash === "add-product" ||
        hash === "orders"
      ) {
        setSection(hash);
      } else {
        setSection("dashboard");
      }
    };

    updateSection();

    window.addEventListener("hashchange", updateSection);

    return () => {
      window.removeEventListener("hashchange", updateSection);
    };
  }, []);

  // Section change aur URL update
  const navigateTo = (nextSection: AdminSection) => {
    setSection(nextSection);

    if (nextSection === "dashboard") {
      window.history.replaceState(null, "", "/admin");
    } else {
      window.history.replaceState(null, "", `/admin#${nextSection}`);
    }
  };

  // Products fetch
  const {
    data: products = [],
    isLoading: productsLoading,
    error: productsError,
  } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  // Orders fetch
  const {
    data: orders = [],
    isLoading: ordersLoading,
    error: ordersError,
  } = useQuery({
    queryKey: ["orders"],
    queryFn: getOrders,
  });

  // Add / Update product
  const productMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string | null;
      data: ProductFormData;
    }) =>
      id ? updateProduct(id, data) : addProduct(data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["products"] });

      setFormData(emptyForm);
      setEditingId(null);
      navigateTo("products");
    },
  });

  // Delete product
  const deleteMutation = useMutation({
    mutationFn: deleteProduct,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // Update order status
  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: OrderStatus;
    }) => updateOrderStatus(id, status),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  // Product form submit
  const handleProductSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    productMutation.mutate({
      id: editingId,
      data: {
        ...formData,
        price: Number(formData.price),
        imageUrl: formData.imageUrl || "",
      },
    });
  };

  // Edit product
  const handleEdit = (product: Product) => {
    setFormData({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description || "",
      imageUrl: product.imageUrl || "",
    });

    setEditingId(product._id);
    navigateTo("add-product");
  };

  // Cancel edit
  const handleCancel = () => {
    setFormData(emptyForm);
    setEditingId(null);
    navigateTo("products");
  };

  // Dashboard calculations
  const today = new Date();

  const todaysOrders = orders.filter((order) => {
    const orderDate = new Date(order.createdAt);

    return (
      orderDate.getDate() === today.getDate() &&
      orderDate.getMonth() === today.getMonth() &&
      orderDate.getFullYear() === today.getFullYear()
    );
  });

  const totalSales = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((total, order) => total + order.totalPrice, 0);

  const recentOrders = orders.slice(0, 5);

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <main className={UI_STYLES.adminPage}>
      <div className={UI_STYLES.adminContainer}>

        {/* Header */}
        <div className={LAYOUT_STYLES.adminHeader}>
          <div>
            <h1 className={LAYOUT_STYLES.adminTitle}>
              {section === "dashboard" && "Admin Dashboard"}
              {section === "products" && "All Products"}
              {section === "add-product" &&
                (editingId ? "Edit Product" : "Add Product")}
              {section === "orders" && "All Orders"}
            </h1>

            <p className={LAYOUT_STYLES.adminSubtitle}>
              Manage your Daraz Clone store
            </p>
          </div>
        </div>

        {/* Dashboard */}
        {section === "dashboard" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white p-5 rounded-lg shadow">
                <p className="text-gray-500 text-sm">Total Products</p>
                <h2 className="text-3xl font-bold mt-2">
                  {productsLoading ? "..." : products.length}
                </h2>
              </div>

              <div className="bg-white p-5 rounded-lg shadow">
                <p className="text-gray-500 text-sm">Total Orders</p>
                <h2 className="text-3xl font-bold mt-2">
                  {ordersLoading ? "..." : orders.length}
                </h2>
              </div>

              <div className="bg-white p-5 rounded-lg shadow">
                <p className="text-gray-500 text-sm">Today's Orders</p>
                <h2 className="text-3xl font-bold mt-2">
                  {ordersLoading ? "..." : todaysOrders.length}
                </h2>
              </div>

              <div className="bg-white p-5 rounded-lg shadow">
                <p className="text-gray-500 text-sm">Total Sales</p>
                <h2 className="text-2xl font-bold mt-2">
                  {ordersLoading
                    ? "..."
                    : `Rs. ${totalSales.toLocaleString("en-PK")}`}
                </h2>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h2 className={LAYOUT_STYLES.adminSectionTitle}>
                Recent Orders
              </h2>

              {ordersLoading ? (
                <p>Loading orders...</p>
              ) : ordersError ? (
                <p className="text-red-600">Could not load orders.</p>
              ) : recentOrders.length === 0 ? (
                <p>No orders found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b bg-gray-50">
                        <th className="p-3">Customer</th>
                        <th className="p-3">Phone</th>
                        <th className="p-3">Total</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((order: Order) => (
                        <tr key={order._id} className="border-b">
                          <td className="p-3">{order.customer.fullName}</td>
                          <td className="p-3">{order.customer.phone}</td>
                          <td className="p-3">
                            Rs. {order.totalPrice.toLocaleString("en-PK")}
                          </td>
                          <td className="p-3">{order.status}</td>
                          <td className="p-3 whitespace-nowrap">
                            {formatDate(order.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <button
                type="button"
                onClick={() => navigateTo("orders")}
                className="mt-4 bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
              >
                View All Orders
              </button>
            </div>
          </>
        )}

        {/* All Products */}
        {section === "products" && (
          <div className="bg-white rounded-lg shadow p-5">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
              <h2 className="text-xl font-bold">All Products</h2>
            </div>

            {productsLoading ? (
              <p>Loading products...</p>
            ) : productsError ? (
              <p className="text-red-600">
                {productsError.message || "Could not load products."}
              </p>
            ) : products.length === 0 ? (
              <p>No products found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-3">Product</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product: Product) => (
                      <tr key={product._id} className="border-b">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            {product.imageUrl && (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-12 h-12 object-cover rounded"
                              />
                            )}
                            <span>{product.name}</span>
                          </div>
                        </td>

                        <td className="p-3">{product.category}</td>

                        <td className="p-3">
                          Rs. {product.price.toLocaleString("en-PK")}
                        </td>

                        <td className="p-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(product)}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={deleteMutation.isPending}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    "Are you sure you want to delete this product?"
                                  )
                                ) {
                                  deleteMutation.mutate(product._id);
                                }
                              }}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {deleteMutation.isError && (
              <p className="text-red-600 mt-3">
                {deleteMutation.error.message || "Could not delete product."}
              </p>
            )}
          </div>
        )}

        {/* Add / Edit Product */}
        {section === "add-product" && (
          <div className="bg-white rounded-lg shadow p-5 max-w-3xl">
            <h2 className="text-xl font-bold mb-5">
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>

            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div>
                <label className="block mb-1 font-medium">Product Name</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Price</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={formData.price || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, price: Number(e.target.value) })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter price"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Category</label>
                <input
                  required
                  type="text"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter category"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Image URL</label>
                <input
                  type="url"
                  value={formData.imageUrl || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, imageUrl: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter image URL"
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Description</label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter product description"
                />
              </div>

              {productMutation.isError && (
                <p className="text-red-600">
                  {productMutation.error.message || "Could not save product."}
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={productMutation.isPending}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg disabled:opacity-50"
                >
                  {productMutation.isPending
                    ? "Saving..."
                    : editingId
                    ? "Update Product"
                    : "Add Product"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Orders */}
        {section === "orders" && (
          <div className="bg-white rounded-lg shadow p-5">
            <h2 className="text-xl font-bold mb-4">All Orders</h2>

            {ordersLoading ? (
              <p>Loading orders...</p>
            ) : ordersError ? (
              <p className="text-red-600">
                {ordersError.message || "Could not load orders."}
              </p>
            ) : orders.length === 0 ? (
              <p>No orders found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-3">Customer</th>
                      <th className="p-3">Phone</th>
                      <th className="p-3">Address</th>
                      <th className="p-3">Items</th>
                      <th className="p-3">Total</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order: Order) => (
                      <tr key={order._id} className="border-b">
                        <td className="p-3">{order.customer.fullName}</td>
                        <td className="p-3">{order.customer.phone}</td>
                        <td className="p-3">
                          {order.customer.address}, {order.customer.city}
                        </td>
                        <td className="p-3">
                          {order.items.map((item) => (
                            <div key={item.productId}>
                              {item.name} × {item.quantity}
                            </div>
                          ))}
                        </td>
                        <td className="p-3 font-semibold">
                          Rs. {order.totalPrice.toLocaleString("en-PK")}
                        </td>
                        <td className="p-3">
                          <select
                            value={order.status}
                            disabled={statusMutation.isPending}
                            onChange={(event) =>
                              statusMutation.mutate({
                                id: order._id,
                                status: event.target.value as OrderStatus,
                              })
                            }
                            className="border rounded px-2 py-1"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {statusMutation.isError && (
              <p className="text-red-600 mt-3">
                {statusMutation.error.message || "Could not update order status."}
              </p>
            )}

            {statusMutation.isSuccess && (
              <p className="text-green-600 mt-3">
                Order status updated successfully.
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
