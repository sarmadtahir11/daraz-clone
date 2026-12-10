
import { connection } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { UI_STYLES } from "@/constants";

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
    return (
      <div className={UI_STYLES.productDetailsError}>
        Product not found.
      </div>
    );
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

    return (
      <div className={UI_STYLES.productDetailsError}>
        Could not load product.
      </div>
    );
  }

  if (!product) {
    return (
      <div className={UI_STYLES.productDetailsError}>
        Product not found.
      </div>
    );
  }

  return (
    <main className={UI_STYLES.productDetailsPage}>
      <div className={UI_STYLES.productDetailsContainer}>
        {/* Product Image */}
        <div className={UI_STYLES.productDetailsImage}>
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className={UI_STYLES.productDetailsImageContent}
            />
          ) : (
            <span className={UI_STYLES.productDetailsPlaceholder}>
              🛍️
            </span>
          )}
        </div>

        {/* Product Information */}
        <div className={UI_STYLES.productDetailsInfo}>
          <h1 className={UI_STYLES.productDetailsTitle}>
            {product.name}
          </h1>

          <p className={UI_STYLES.productDetailsPrice}>
            Rs. {Number(product.price).toLocaleString("en-PK")}
          </p>

          <p className={UI_STYLES.productDetailsCategory}>
            Category: {product.category}
          </p>

          <p className={UI_STYLES.productDetailsDescription}>
            {product.description ||
              "No product description available."}
          </p>
        </div>
      </div>
    </main>
  );
}
