
import { useEffect, useState } from "react";
import { ArrowUpRight, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import Price from "../common/Price";
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem
} from "../../services/wishlist.service";

function getId(value) {
  if (!value) return "";
  return typeof value === "object" ? value._id : value;
}

export default function ProductCard({ product }) {
  const [wishlisted, setWishlisted] = useState(true);
  const [wishlistItemId, setWishlistItemId] = useState(null);
  const [loading, setLoading] = useState(false);

  const productId = getId(product.id || product._id);

  useEffect(() => {
    let active = true;

    async function loadWishlist() {
      try {
        const items = await getWishlist();

        if (!active || !Array.isArray(items)) return;

        const existing = items.find(
          (item) => getId(item.productId) === productId
        );

        setWishlisted(Boolean(existing));
        setWishlistItemId(existing?._id || null);
      } catch (error) {
        console.error("Unable to load wishlist:", error);

        if (active) {
          setWishlisted(false);
          setWishlistItemId(null);
        }
      }
    }

    if (productId) {
      loadWishlist();
    }

    return () => {
      active = false;
    };
  }, [productId]);

  async function handleWishlist() {
    if (loading) return;

    setLoading(true);

    try {
      if (wishlisted && wishlistItemId) {
        await removeWishlistItem(wishlistItemId);

        setWishlisted(false);
        setWishlistItemId(null);
        return;
      }

      const variants = (product.variants || []).filter(
        (variant) => variant.isActive !== false
      );

      const variant = variants.find((item) =>
        (item.sizes || []).some(
          (size) => size.isActive !== false
        )
      );

      const size =
        variant?.sizes?.find(
          (item) =>
            item.isActive !== false &&
            Number(item.stock) > 0
        ) ||
        variant?.sizes?.find(
          (item) => item.isActive !== false
        );

      if (!productId || !variant?._id || !size?._id) {
        window.alert("This product has no available variant or size.");
        return;
      }

      const response = await addWishlistItem({
        productId,
        variantId: variant._id,
        sizeOptionId: size._id
      });

      const savedItem = response?.data || response;

      setWishlisted(true);
      setWishlistItemId(savedItem?._id || null);
    } catch (error) {
      console.error("Wishlist action failed:", error);

      if (error.response?.status === 401) {
        window.alert("Please log in to use your wishlist.");
      } else {
        window.alert(
          error.response?.data?.message ||
          "Unable to update your wishlist."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="min-w-0 group">
      <div className="relative overflow-hidden rounded-xl bg-[#eee5d8]">
        <Link
          to={product.to || "/shop"}
          aria-label={`View ${product.name}`}
          className="block aspect-[3/4] overflow-hidden"
        >
          <img
            src={product.image || product.imagePath || product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </Link>

        {product.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-ivory-50/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-burgundy sm:text-xs">
            {product.tag}
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlist}
          disabled={loading}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
          className="absolute z-20 flex items-center justify-center w-10 h-10 transition-transform bg-white rounded-full right-3 top-3 hover:scale-105 disabled:opacity-50"
        >
          <Heart
            size={22}
            color={wishlisted ? "#DC2626" : "#51452F"}
            fill={wishlisted ? "#DC2626" : "none"}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>

        <Link
          to={product.to || "/shop"}
          className="absolute flex items-center justify-center w-10 h-10 transition-colors rounded-full bottom-3 right-3 bg-ivory-50 text-burgundy hover:bg-gold-light"
          aria-label={`Explore ${product.name}`}
        >
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>

      <div className="pt-4">
        <Link
          to={product.to || "/shop"}
          className="text-xl leading-snug transition-colors font-display text-ink hover:text-burgundy sm:text-2xl"
        >
          {product.name}
        </Link>

        <div className="mt-2 text-sm">
          <Price
            amountInr={product.priceInr ?? product.price}
            compareAtInr={product.compareAtInr ?? product.compareAtPrice}
          />
        </div>
      </div>
    </article>
  );
}
