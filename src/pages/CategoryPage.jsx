
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export default function CategoryPage() {
  const { slug } = useParams();

  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCategory() {
      try {
        setLoading(true);
        setError("");

        const categoryResponse = await axios.get(
          `${API_URL}/categories/slug/${slug}`,
          { signal: controller.signal }
        );

        const categoryData =
          categoryResponse.data.category ??
          categoryResponse.data.data ??
          categoryResponse.data;

        setCategory(categoryData);

        const productsResponse = await axios.get(
          `${API_URL}/products`,
          {
            params: { category: categoryData._id },
            signal: controller.signal,
          }
        );

        const productsData =
          productsResponse.data.products ??
          productsResponse.data.data ??
          productsResponse.data;

        setProducts(Array.isArray(productsData) ? productsData : []);
      } catch (err) {
        if (err.name === "CanceledError") return;

        setError(
          err.response?.data?.message ||
            "Unable to load this category."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchCategory();

    return () => controller.abort();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <p>Loading category...</p>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-semibold">Category not found</h1>
        <p>{error || "This category may have been removed."}</p>
        <Link to="/shop" className="underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold">{category.name}</h1>

        {category.description && (
          <p className="mt-3 text-gray-600">
            {category.description}
          </p>
        )}
      </header>

      {products.length === 0 ? (
        <p className="text-gray-500">
          No products available in this category yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <Link
              key={product._id}
              to={`/product/${product._id}`}
              className="group"
            >
              <img
                src={
                  product.images?.[0]?.url ||
                  product.image ||
                  "/placeholder.png"
                }
                alt={product.name}
                className="w-full aspect-[3/4] object-cover rounded"
              />

              <h2 className="mt-3 font-medium">
                {product.name}
              </h2>

              {product.price != null && (
                <p className="mt-1">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
