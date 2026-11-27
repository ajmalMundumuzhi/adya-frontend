import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Heart } from "lucide-react";
import Price from "../common/Price";
import { getProductById } from "../../services/store.service";
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem
} from "../../services/wishlist.service";

function getReferenceId(value) {
  if (!value) return "";
  return String(typeof value === "object" ? value._id : value);
}

// Picks the first active variant and its best size (in stock preferred)
function pickVariantAndSize(variants = []) {
  const variant = variants.find((v) => v.isActive !== false);
  const size =
    variant?.sizes?.find((s) => s.isActive !== false && Number(s.stock) > 0) ||
    variant?.sizes?.find((s) => s.isActive !== false);
  return { variant, size };
}

export default function ProductCard({ product }) {
  const [showBack, setShowBack] = useState(false);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(true);
  const [wishlistActionLoading, setWishlistActionLoading] = useState(false);

  const productId = getReferenceId(product?.id || product?._id);

  const {
    name,
    price,
    compareAtPrice,
    image,
    imagePath,
    images,
    backImage,
    tag,
    to,
    variants = []
  } = product || {};

  const productUrl = to || `/product/${productId}`;

  const { variant: availableVariant, size: availableSize } =
    pickVariantAndSize(variants);

  // ---- DIAGNOSTIC (remove once fixed) ----
  console.log("CARD", {
    productId,
    variantsCount: variants.length,
    variantId: availableVariant?._id,
    sizeId: availableSize?._id,
    wishlistLoading
  });

  useEffect(() => {
    let active = true;

    async function loadWishlist() {
      try {
        const items = await getWishlist();
        if (active) setWishlistItems(Array.isArray(items) ? items : []);
      } catch (error) {
        console.error("Unable to load wishlist:", error);
        if (active) setWishlistItems([]);
      } finally {
        if (active) setWishlistLoading(false);
      }
    }

    if (productId) {
      loadWishlist();
    } else {
      setWishlistLoading(false);
    }

    return () => {
      active = false;
    };
  }, [productId]);

  // Heart is filled if ANY variant/size of this product is saved
  const savedItems = wishlistItems.filter(
    (item) => getReferenceId(item.productId) === productId
  );
  const wishlisted = savedItems.length > 0;

  async function refreshWishlist() {
    const items = await getWishlist();
    setWishlistItems(Array.isArray(items) ? items : []);
  }

  async function handleWishlist() {
    console.log("WISHLIST CLICKED", { productId, wishlisted });

    if (wishlistLoading || wishlistActionLoading || !productId) return;

    setWishlistActionLoading(true);

    try {
      if (wishlisted) {
        // Remove every saved entry for this product
        await Promise.all(savedItems.map((item) => removeWishlistItem(item._id)));
        const removedIds = savedItems.map((item) => getReferenceId(item._id));
        setWishlistItems((current) =>
          current.filter((item) => !removedIds.includes(getReferenceId(item._id)))
        );
        return;
      }

      // Use card data if present, otherwise fetch the full product
      let variant = availableVariant;
      let size = availableSize;

      if (!variant || !size) {
        console.warn("Card has no variants, fetching product:", productId);
        const full = await getProductById(productId);
        ({ variant, size } = pickVariantAndSize(full?.variants || []));
      }

      if (!variant || !size) {
        window.alert("This product currently has no available size.");
        return;
      }

      await addWishlistItem({
        productId,
        variantId: variant._id,
        sizeOptionId: size._id
      });

      await refreshWishlist();
    } catch (error) {
      console.error("Wishlist action failed:", error);

      if (error.response?.status === 401) {
        window.alert("Please log in to use your wishlist.");
      } else {
        window.alert(
          error.response?.data?.message || "Unable to update your wishlist."
        );
      }
    } finally {
      setWishlistActionLoading(false);
    }
  }

  if (!product) return null;

  return (
    <article className="min-w-0 group">
      <div
        className="relative overflow-hidden rounded-sm bg-ivory-100"
        onMouseEnter={() => {
          if (backImage) setShowBack(true);
        }}
        onMouseLeave={() => setShowBack(false)}
      >
        <Link
          to={productUrl}
          aria-label={`View ${name}`}
          className="relative block aspect-[3/4] overflow-hidden"
          onClick={(event) => {
            if (backImage && !showBack) {
              event.preventDefault();
              setShowBack(true);
            }
          }}
        >
          <img
            src={image || imagePath || images?.[0]}
            alt={`${name} front view`}
            loading="lazy"
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              showBack && backImage ? "opacity-0" : "opacity-100"
            }`}
          />

          {backImage && (
            <img
              src={backImage}
              alt={`${name} back view`}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
                showBack ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
        </Link>

        {tag && (
          <span className="absolute left-3 top-3 bg-ivory-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-burgundy sm:left-4 sm:top-4">
            {tag}
          </span>
        )}

        {/* <button
          type="button"
          onClick={handleWishlist}
          disabled={wishlistLoading || wishlistActionLoading}
          aria-label={
            wishlisted
              ? `Remove ${name} from wishlist`
              : `Add ${name} to wishlist`
          }
          aria-pressed={wishlisted}
          className="absolute z-20 inline-flex items-center justify-center transition-colors rounded-full right-3 top-3 h-9 w-9 bg-ivory-50/95 hover:bg-white disabled:opacity-50 sm:right-4 sm:top-4"
        >
          <Heart
            size={17}
            strokeWidth={1.8}
            color={wishlisted ? "#DC2626" : "#51452F"}
            fill={wishlisted ? "#DC2626" : "none"}
            aria-hidden="true"
          />
        </button> */}

        <Link
          to={productUrl}
          aria-label={`View details for ${name}`}
          className="absolute inline-flex items-center justify-center w-10 h-10 transition-colors rounded-full bottom-3 right-3 bg-ivory-50 text-burgundy hover:bg-gold-light sm:bottom-4 sm:right-4"
        >
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>

      <div className="pt-4">
        <Link
          to={productUrl}
          className="text-sm font-medium leading-6 transition-colors line-clamp-2 text-ink hover:text-burgundy sm:text-base"
        >
          {name}
        </Link>

        <div className="mt-2 text-sm">
          <Price amountAUD={price} compareAtAUD={compareAtPrice} />
        </div>
      </div>
    </article>
  );
}