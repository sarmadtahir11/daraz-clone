
import { connection } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

export const instant = false;

type ProductDetailsProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProductDetails({
  params,
}: ProductDetailsProps) {
  const { id } = await params;

  if (!ObjectId.isValid(id)) {
    return <div className="p-8">Product not found.</div>;
  }

  let product;

  try {
    await connection();

    const client = await clientPromise;
    const db = client.db();

    product = await db.collection("products").findOne({
      _id: new ObjectId(id),
    });
  } catch (error) {
    console.error("Product fetch error:", error);

    return <div className="p-8">Could not load product.</div>;
  }

  if (!product) {
    return <div className="p-8">Product not found.</div>;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto grid max-w-5xl gap-8 rounded-lg bg-white p-8 shadow md:grid-cols-2">

        {/* Product Image */}
        <div className="flex h-80 items-center justify-center overflow-hidden rounded-lg bg-blue-100">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="text-8xl">🛍️</span>
          )}
        </div>

        {/* Product Information */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            {product.name}
          </h1>

          <p className="mt-4 text-2xl font-bold text-orange-600">
            Rs. {Number(product.price).toLocaleString("en-PK")}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Category: {product.category}
          </p>

          <p className="mt-6 text-gray-600">
            {product.description ||
              "No product description available."}
          </p>
        </div>
      </div>
    </main>
  );
}
