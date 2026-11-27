
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight
} from "lucide-react";
import useCurrency from "../hooks/useCurrency";
import useCart from "../hooks/useCart";
import {
  getWishlist,
  removeWishlistItem
} from "../services/wishlist.service";

function getReference(value) {
  if (!value) return null;
  return typeof value === "object" ? value : null;
}

function formatWishlistItem(item) {
  const product = getReference(item.productId);
  const variant = getReference(item.variantId);

  if (!product) return null;

  const size = variant?.sizes?.find(
    (size) =>
      String(size._id) === String(item.sizeOptionId)
  );

  return {
    wishlistItemId: item._id,
    id: product._id,
    name: product.name,
    slug: product.slug,
    image:
      variant?.images?.[0] ||
      product.imagePath ||
      product.images?.[0] ||
      "",
    price: Number(size?.price ?? product.price ?? 0),
    compareAtPrice: Number(size?.compareAtPrice ?? 0),
    variantId: variant?._id,
    sizeOptionId: item.sizeOptionId,
    color: variant?.color,
    size: size?.size,
    stock: Number(size?.stock ?? 0),
    product
  };
}

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  const { format } = useCurrency();
  const { addToCart } = useCart();

  useEffect(() => {
    let active = true;

    async function loadWishlist() {
      try {
        setLoading(true);
        setError("");

        const items = await getWishlist();

        if (!active) return;

        const formatted = (Array.isArray(items) ? items : [])
          .map(formatWishlistItem)
          .filter(Boolean);

        setProducts(formatted);
      } catch (error) {
        if (active) {
          setError(
            error.response?.data?.message ||
            "Unable to load your wishlist."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadWishlist();

    return () => {
      active = false;
    };
  }, []);

  async function removeProduct(product) {
    if (removingId) return;

    try {
      setRemovingId(product.wishlistItemId);

      await removeWishlistItem(product.wishlistItemId);

      setProducts((current) =>
        current.filter(
          (item) =>
            item.wishlistItemId !== product.wishlistItemId
        )
      );
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
        "Unable to remove this product."
      );
    } finally {
      setRemovingId(null);
    }
  }

  function moveToCart(product) {
    if (!product.variantId || !product.sizeOptionId) {
      window.alert("Unable to add this product to your bag.");
      return;
    }

    if (product.stock <= 0) {
      window.alert("This product is currently out of stock.");
      return;
    }

    addToCart(
      {
        id: product.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        variantId: product.variantId,
        sizeOptionId: product.sizeOptionId,
        selectedColor: product.color,
        selectedSize: product.size,
        price: product.price,
        compareAtPrice: product.compareAtPrice || null,
        stock: product.stock,
        image: product.image,
        description: product.product.description || ""
      },
      1
    );

    removeProduct(product);
  }

  return (
    <main className="min-h-screen px-4 py-12 bg-ivory-100 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 border-b border-[#C4B382]/40 pb-7 sm:mb-12">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#8D7547]">
            Your personal collection
          </p>

          <div className="flex items-center gap-3">
            <Heart
              size={27}
              strokeWidth={1.4}
              className="text-[#A58F5D]"
            />

            <h1 className="font-display text-4xl text-[#51452F] sm:text-5xl">
              My Wishlist
            </h1>
          </div>

          <p className="mt-3 text-sm text-ink/60">
            {products.length}{" "}
            {products.length === 1 ? "piece" : "pieces"} saved for later
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-sm text-center text-ink/60">
            Loading your wishlist...
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 text-sm font-semibold text-[#75633D] underline"
            >
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center py-16 text-center">
            <Heart
              size={48}
              strokeWidth={1.2}
              className="text-[#C4B382]"
            />

            <h2 className="mt-6 font-display text-3xl text-[#51452F]">
              Your wishlist is waiting
            </h2>

            <p className="max-w-md mt-3 text-sm leading-6 text-ink/60">
              Save the sarees you love and keep your favourite styles close.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-3 bg-[#75633D] px-7 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#51452F]"
            >
              Explore collection
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
            {products.map((product) => (
              <article
                key={product.wishlistItemId}
                className="min-w-0 group"
              >
                <div className="relative overflow-hidden rounded-sm bg-[#E8D9B9] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <Link
                    to={`/product/${product.id}`}
                    className="block aspect-[3/4] overflow-hidden"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name || "Saved product"}
                        loading="lazy"
                        className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-[#75633D]">
                        Image unavailable
                      </div>
                    )}
                  </Link>

                  <button
                    type="button"
                    onClick={() => removeProduct(product)}
                    disabled={removingId === product.wishlistItemId}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9ED]/95 text-[#75633D] shadow-sm transition hover:bg-[#75633D] hover:text-white disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="pt-4">
                  <Link
                    to={`/product/${product.id}`}
                    className="font-display text-base leading-6 text-[#51452F] transition hover:text-[#8D7547] sm:text-lg"
                  >
                    {product.name}
                  </Link>

                  {product.color && (
                    <p className="mt-1 text-xs text-ink/60">
                      Colour: {product.color}
                    </p>
                  )}

                  {product.size && (
                    <p className="mt-1 text-xs text-ink/60">
                      Size: {product.size}
                    </p>
                  )}

                  <p className="mt-2 text-sm font-medium text-[#75633D]">
                    {format(product.price)}
                  </p>

                  <button
                    type="button"
                    onClick={() => moveToCart(product)}
                    disabled={product.stock <= 0}
                    className="mt-4 flex w-full items-center justify-center gap-2 border border-[#C4B382] px-3 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#75633D] transition hover:bg-[#75633D] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
                  >
                    <ShoppingBag size={15} />
                    {product.stock > 0 ? "Move to bag" : "Out of stock"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
