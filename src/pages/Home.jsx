
import { useEffect, useState } from "react";
import HeroSlideshow from "../components/home/HeroSlideshow";
import CategorySection from "../components/home/CategorySection";
import ProductSection from "../components/home/ProductSection";
import useHomepageSettings from "../hooks/useHomeSettings";
import { getProducts } from "../services/store.service";
import HighlightsMarquee from "../components/home/HighlightsMarquee";
import AboutSection from "../components/home/AboutSection";
import FaqSection from "../components/home/FaqSection";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [bestsellerProducts, setBestsellerProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const homepage = useHomepageSettings();

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const allProducts = await getProducts({ limit: 100 });

        const activeProducts = allProducts.filter(
          (product) => product.isActive !== false
        );

        const markedBestsellers = activeProducts.filter(
          (product) => product.isBestSeller === true
        );

        const formatProducts = (items) =>
          items.map((product) => {
            const productId =
              product.slug || product._id || product.id;

            const images = Array.isArray(product.images)
              ? product.images
              : [];

            return {
              id: productId,
              name: product.name,
              price: Number(product.price) || 0,
              compareAtPrice: product.compareAtPrice ?? null,
              image:
                product.imagePath ||
                product.image ||
                images[0] ||
                "",
              backImage: images[1] || "",
              tag:
                Number(product.stock) > 0
                  ? "In stock"
                  : "Sold out",
              to: `/product/${productId}`,
            };
          });

        if (!cancelled) {
          setProducts(formatProducts(activeProducts));
          setBestsellerProducts(formatProducts(markedBestsellers));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            "Unable to load products. Please try again later."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const arrivals = products.slice(0, 4);
  const bestsellers = bestsellerProducts.slice(0, 3);

  return (
    <div>
      <HeroSlideshow />

      <CategorySection />

      <ProductSection
        eyebrow="LOVED CLASSICS"
        title="Bestsellers"
        description="Discover timeless pieces from the ESTEE collection."
        products={bestsellers}
        linkTo="/shop"
        linkLabel="Shop all sarees"
        tone="soft"
      />

      {loading && (
        <p className="py-8 text-sm text-center text-gray-500">
          Loading products...
        </p>
      )}

      {error && (
        <p className="py-8 text-sm text-center text-red-600">
          {error}
        </p>
      )}

      <ProductSection
        eyebrow={homepage.arrivals.eyebrow}
        title={homepage.arrivals.title}
        description={homepage.arrivals.description}
        products={arrivals}
        linkTo="/shop"
        linkLabel={homepage.arrivals.linkLabel}
      />

      <HighlightsMarquee />

      <AboutSection />

      <FaqSection />
    </div>
  );
}
