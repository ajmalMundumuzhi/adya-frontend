import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Feather,
  Heart,
  HeartHandshake,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Package,
  Plus,
  RefreshCw,
  Share2,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Truck,
  Wind,
  X,
} from "lucide-react";
import Price from "../components/common/Price";
import useCart from "../hooks/useCart";
import { getProductById, getProducts } from "../services/store.service";
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
} from "../services/wishlist.service";
import ReviewSection from "../components/reviews/ReviewSection";

// ---- Editable static content (replace with your real policies and copy) ----
const TRUST = [
  { icon: ShieldCheck, label: "Secure payment" },
  { icon: Package, label: "Premium quality" },
  { icon: HeartHandshake, label: "Loved by customers" },
];

const DELIVERY = [
  { icon: Truck, label: "Delivery estimates confirmed at checkout" },
  { icon: Banknote, label: "Cash on Delivery on eligible orders" },
  { icon: RefreshCw, label: "Easy exchange on eligible items" },
];

const FEATURES = [
  { icon: Feather, label: "Ultra Soft Fabric" },
  { icon: Shirt, label: "Bra-Free Friendly" },
  { icon: Minimize2, label: "Low Shrinkage" },
  { icon: Baby, label: "Pregnancy Friendly" },
  { icon: HeartHandshake, label: "Loved by Women" },
];

const LOVE_IT = [
  { icon: Wind, label: "Doesn't cling to the body" },
  { icon: Feather, label: "Lightweight even in summer" },
  { icon: Moon, label: "Soft enough to sleep in" },
  { icon: Shirt, label: "No need for a quick outfit change when guests arrive." },
  { icon: Crown, label: "Feels premium from the first wear" },
  { icon: Sparkles, label: "Made for everyday comfort" },
];
// -----------------------------------------------------------------------------

function formatProduct(product) {
  const sizes = (product.variants || [])
    .filter((variant) => variant.isActive !== false)
    .flatMap((variant) =>
      (variant.sizes || []).filter((size) => size.isActive !== false)
    )
    .filter((size) => Number.isFinite(Number(size.price)));

  const lowestPricedSize = sizes.reduce((lowest, size) => {
    if (!lowest || Number(size.price) < Number(lowest.price)) {
      return size;
    }
    return lowest;
  }, null);

  const firstVariantImage = (product.variants || [])
    .find((variant) => variant.isActive !== false && variant.images?.length)
    ?.images?.[0];

  return {
    ...product,
    id: product._id,
    priceAUD: lowestPricedSize ? Number(lowestPricedSize.price) : 0,
    compareAtAUD: lowestPricedSize?.compareAtPrice
      ? Number(lowestPricedSize.compareAtPrice)
      : 0,
    image: product.imagePath || firstVariantImage || product.images?.[0] || "",
    to: `/product/${product.slug || product._id}`,
  };
}

function Accordion({ items, openId, onToggle }) {
  return (
    <div className="mt-8 border-t border-[#59320E]/15">
      {items.map(({ id, title, content }) => {
        const isOpen = openId === id;
        return (
          <div key={id} className="border-b border-[#59320E]/15">
            <h3>
              <button
                type="button"
                id={`acc-btn-${id}`}
                aria-expanded={isOpen}
                aria-controls={`acc-panel-${id}`}
                onClick={() => onToggle(isOpen ? null : id)}
                className="flex w-full items-center justify-between py-5 text-left text-sm font-medium uppercase tracking-wide text-[#59320E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#59320E]"
              >
                {title}
                {isOpen ? (
                  <Minus size={16} aria-hidden="true" />
                ) : (
                  <Plus size={16} aria-hidden="true" />
                )}
              </button>
            </h3>
            <div
              id={`acc-panel-${id}`}
              role="region"
              aria-labelledby={`acc-btn-${id}`}
              className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div className="pb-5 text-sm leading-7 text-[#59320E]/80">
                  {content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [variantIndex, setVariantIndex] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [openSection, setOpenSection] = useState("description");
  const [added, setAdded] = useState(false);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistActionLoading, setWishlistActionLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showSticky, setShowSticky] = useState(false);

  const actionsRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setLoadError("");
      setProduct(null);
      setVariantIndex(0);
      setSizeIndex(0);
      setImageIndex(0);
      setQuantity(1);
      setAdded(false);

      try {
        const result = await getProductById(id);

        if (!active) return;

        if (!result) {
          setLoadError("Product not found.");
          return;
        }

        setProduct(formatProduct(result));

        const allProducts = await getProducts({ limit: 8 });

        if (active) {
          setRelatedProducts(
            (allProducts || [])
              .filter((item) => item._id !== result._id)
              .slice(0, 4)
              .map(formatProduct)
          );
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load this product. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;

    async function loadWishlist() {
      try {
        const items = await getWishlist();
        if (active) {
          setWishlistItems(Array.isArray(items) ? items : []);
        }
      } catch {
        if (active) setWishlistItems([]);
      }
    }

    loadWishlist();

    return () => {
      active = false;
    };
  }, []);

  // Show the sticky add-to-cart bar once the main buttons scroll above the screen
  useEffect(() => {
    const node = actionsRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loading, product]);

  const variants = useMemo(
    () => (product?.variants || []).filter((variant) => variant.isActive !== false),
    [product]
  );

  const selectedVariant = variants[variantIndex] || null;

  const sizes = useMemo(
    () =>
      (selectedVariant?.sizes || []).filter(
        (size) => size.isActive !== false
      ),
    [selectedVariant]
  );

  const selectedSize = sizes[sizeIndex] || null;

  const images = selectedVariant?.images?.length
    ? selectedVariant.images
    : [];

  const mainImage = images[imageIndex] || images[0] || "";

  const priceAUD = Number(selectedSize?.price ?? product?.priceAUD ?? 0);
  const compareAtAUD = Number(
    selectedSize?.compareAtPrice ?? product?.compareAtAUD ?? 0
  );

  const stock = Number(selectedSize?.stock ?? 0);

  const isInStock = Boolean(
    selectedSize && selectedSize.isActive !== false && stock > 0
  );

  const discount =
    compareAtAUD > priceAUD && compareAtAUD > 0
      ? Math.round((1 - priceAUD / compareAtAUD) * 100)
      : 0;

  const getReferenceId = (value) => {
    if (!value) return "";
    return typeof value === "object" ? value._id : value;
  };

  const wishlistIds = [
    ...new Set(wishlistItems.map((item) => getReferenceId(item.productId))),
  ];

  const isWishlistItem = (productId, variantId, sizeOptionId) =>
    wishlistItems.some(
      (item) =>
        getReferenceId(item.productId) === productId &&
        getReferenceId(item.variantId) === variantId &&
        getReferenceId(item.sizeOptionId) === sizeOptionId
    );

  const wishlist = Boolean(
    product &&
      selectedVariant &&
      selectedSize &&
      isWishlistItem(product.id, selectedVariant._id, selectedSize._id)
  );

  const refreshWishlist = async () => {
    const items = await getWishlist();
    setWishlistItems(Array.isArray(items) ? items : []);
  };

  const handleToggleWishlist = async () => {
    if (!product || !selectedVariant || !selectedSize || wishlistActionLoading) {
      return;
    }

    setWishlistActionLoading(true);

    try {
      const existingItem = wishlistItems.find(
        (item) =>
          getReferenceId(item.productId) === product.id &&
          getReferenceId(item.variantId) === selectedVariant._id &&
          getReferenceId(item.sizeOptionId) === selectedSize._id
      );

      if (existingItem) {
        await removeWishlistItem(existingItem._id);
        setWishlistItems((current) =>
          current.filter((item) => item._id !== existingItem._id)
        );
      } else {
        await addWishlistItem({
          productId: product.id,
          variantId: selectedVariant._id,
          sizeOptionId: selectedSize._id,
        });
        await refreshWishlist();
      }
    } catch (error) {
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
  };

  const handleRelatedWishlist = async (item) => {
    if (wishlistActionLoading) return;

    const availableVariant = (item.variants || []).find(
      (variant) => variant.isActive !== false
    );

    const availableSize = availableVariant?.sizes?.find(
      (size) => size.isActive !== false && Number(size.stock) > 0
    );

    if (!availableVariant || !availableSize) {
      window.alert("This product currently has no available size.");
      return;
    }

    setWishlistActionLoading(true);

    try {
      const existingItem = wishlistItems.find(
        (savedItem) =>
          getReferenceId(savedItem.productId) === item.id &&
          getReferenceId(savedItem.variantId) === availableVariant._id &&
          getReferenceId(savedItem.sizeOptionId) === availableSize._id
      );

      if (existingItem) {
        await removeWishlistItem(existingItem._id);
        setWishlistItems((current) =>
          current.filter((savedItem) => savedItem._id !== existingItem._id)
        );
      } else {
        await addWishlistItem({
          productId: item.id,
          variantId: availableVariant._id,
          sizeOptionId: availableSize._id,
        });
        await refreshWishlist();
      }
    } catch (error) {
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
  };

  const selectVariant = (index) => {
    setVariantIndex(index);
    setSizeIndex(0);
    setImageIndex(0);
    setQuantity(1);
    setAdded(false);
  };

  const changeImage = (direction) => {
    if (!images.length) return;

    setImageIndex(
      (current) => (current + direction + images.length) % images.length
    );
  };

  const addCurrentToCart = () => {
    if (!product || !selectedVariant || !selectedSize || !isInStock) return false;
    if (quantity > stock) return false;

    addToCart(
      {
        id: product.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        variantId: selectedVariant._id,
        sizeOptionId: selectedSize._id,
        selectedColor: selectedVariant.color,
        selectedSize: selectedSize.size,
        sku: selectedSize.sku || "",
        price: priceAUD,
        compareAtPrice: compareAtAUD || null,
        stock,
        image: mainImage,
        description: product.description || "",
      },
      quantity
    );

    return true;
  };

  const handleAddToCart = () => {
    if (addCurrentToCart()) setAdded(true);
  };

  const handleBuyNow = () => {
    if (addCurrentToCart()) navigate("/cart");
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-[60vh] bg-white px-5 py-24 text-center text-[#59320E]/70">
        Loading product...
      </main>
    );
  }

  if (!product || loadError || !variants.length) {
    return (
      <main className="min-h-[60vh] bg-white px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-[#59320E]">
          {loadError || "Product not found"}
        </h1>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-[#59320E] px-7 py-3 text-sm text-[#F2EFE6] hover:bg-[#7A5A3C]"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  const highlightText = product.shortDescription || product.description || "";
  const maxQuantity = Math.min(9, stock);

  const specRows = [
    ["Product", product.name],
    ["Color", selectedVariant?.color],
    ["Size", selectedSize?.size || "Not selected"],
    ["SKU", selectedSize?.sku || "Not assigned"],
    ...Object.entries(product.details || {})
      .filter(
        ([, value]) =>
          value !== null &&
          value !== undefined &&
          typeof value !== "object" &&
          String(value).trim() !== ""
      )
      .map(([key, value]) => [
        key
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (character) => character.toUpperCase()),
        String(value),
      ]),
  ];

  const accordionItems = [
    {
      id: "description",
      title: "Description",
      content: (
        <p>
          {product.description ||
            `This ${product.name} is designed for comfort and timeless elegance, a beautiful choice for everyday moments and special occasions.`}
        </p>
      ),
    },
    {
      id: "details",
      title: "Product details",
      content: (
        <dl className="divide-y divide-[#59320E]/10">
          {specRows.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[minmax(100px,0.8fr)_1.2fr] gap-4 py-2.5"
            >
              <dt className="font-medium text-[#59320E]">{label}</dt>
              <dd className="text-[#59320E]/75">{value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      id: "care",
      title: "Shrinkage & wash care",
      content: (
        <p>
          {product.details?.care ||
            product.details?.washCare ||
            "Please follow the care label on the garment for the best results and a longer life."}
        </p>
      ),
    },
    {
      id: "shipping",
      title: "Shipping and returns",
      content: (
        <p>
          Shipping options and delivery estimates are confirmed at checkout.
          Please check the product and delivery details before completing your
          order. Return eligibility is subject to the store&apos;s published
          return policy.
        </p>
      ),
    },
  ];

  const arrowButton =
    "absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[#59320E] shadow-sm backdrop-blur transition hover:bg-white";

  return (
    <main className="min-h-screen bg-white text-[#59320E]">
      <div className="mx-auto max-w-[1500px] px-4 pb-24 sm:px-7 lg:px-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 py-5 text-xs text-[#59320E]/70"
        >
          <Link to="/" className="hover:text-[#59320E]">
            Home
          </Link>
          <ChevronRight size={12} aria-hidden="true" />
          <Link to="/shop" className="hover:text-[#59320E]">
            Shop
          </Link>
          {product.category && (
            <>
              <ChevronRight size={12} aria-hidden="true" />
              <span>{product.category}</span>
            </>
          )}
          <ChevronRight size={12} aria-hidden="true" />
          <span className="max-w-[240px] truncate font-medium text-[#59320E]">
            {product.name}
          </span>
        </nav>

        <section className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12">
          {/* Gallery */}
          <div className="lg:sticky lg:top-6 lg:self-start">
            <div className="flex flex-col-reverse gap-3 lg:flex-row">
              <div className="flex gap-2 overflow-x-auto lg:max-h-[680px] lg:w-[76px] lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:overflow-x-visible">
                {images.map((image, index) => (
                  <button
                    key={`${selectedVariant._id}-${image}-${index}`}
                    type="button"
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={imageIndex === index}
                    onClick={() => setImageIndex(index)}
                    className={`w-16 shrink-0 overflow-hidden border-2 transition lg:w-full ${
                      imageIndex === index
                        ? "border-[#59320E]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name}, view ${index + 1}`}
                      className="aspect-[3/4] w-full object-cover"
                    />
                  </button>
                ))}
              </div>

              <div className="relative min-w-0 flex-1 overflow-hidden bg-[#F2EFE6]">
                {mainImage ? (
                  <img
                    key={`${selectedVariant._id}-${mainImage}`}
                    src={mainImage}
                    alt={`${product.name} in ${selectedVariant.color}`}
                    className="aspect-[3/4] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[3/4] items-center justify-center text-sm text-[#59320E]/60">
                    No product image available
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => changeImage(-1)}
                      aria-label="Previous image"
                      className={`${arrowButton} left-3`}
                    >
                      <ChevronLeft size={20} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => changeImage(1)}
                      aria-label="Next image"
                      className={`${arrowButton} right-3`}
                    >
                      <ChevronRight size={20} aria-hidden="true" />
                    </button>
                  </>
                )}

                <div className="absolute right-3 top-3 flex items-center gap-2">
                  {copied && (
                    <span
                      role="status"
                      className="rounded-full bg-[#59320E] px-3 py-1 text-xs text-[#F2EFE6]"
                    >
                      Link copied
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Copy product link"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#59320E] shadow-sm backdrop-blur transition hover:bg-white"
                  >
                    <Share2 size={17} aria-hidden="true" />
                  </button>
                </div>

                {mainImage && (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Enlarge product image"
                    className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#59320E] shadow-sm backdrop-blur transition hover:bg-white"
                  >
                    <Maximize2 size={17} aria-hidden="true" />
                  </button>
                )}

                {discount > 0 && (
                  <span className="absolute left-3 top-3 rounded-full bg-[#59320E] px-3 py-1 text-xs font-medium text-[#F2EFE6]">
                    {discount}% OFF
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                {product.name}
              </h1>
              <button
                type="button"
                aria-label={wishlist ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={wishlist}
                onClick={handleToggleWishlist}
                className={`mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition ${
                  wishlist
                    ? "border-[#59320E] bg-[#59320E] text-[#F2EFE6]"
                    : "border-[#59320E]/25 text-[#59320E] hover:border-[#59320E]"
                }`}
              >
                <Heart
                  size={19}
                  fill={wishlist ? "currentColor" : "none"}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-medium">
                <Price amountAUD={priceAUD} />
              </span>
              {compareAtAUD > priceAUD && (
                <span className="text-base text-[#59320E]/50 line-through">
                  <Price amountAUD={compareAtAUD} />
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#59320E]/60">Inclusive of all taxes</p>

            <div className="mt-5 border-t border-[#59320E]/15 pt-5">
              {product.details?.fabric && (
                <p className="text-sm">
                  <span className="font-medium">Fabric</span>
                  <span className="text-[#59320E]/75"> : {product.details.fabric}</span>
                </p>
              )}

              {/* Colors */}
              {variants.length > 1 && (
                <div className="mt-5">
                  <p className="mb-3 text-sm">
                    <span className="font-medium">Color</span>
                    <span className="text-[#59320E]/75"> : {selectedVariant.color}</span>
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {variants.map((variant, index) => (
                      <button
                        key={variant._id}
                        type="button"
                        onClick={() => selectVariant(index)}
                        aria-label={`Select ${variant.color} color`}
                        aria-pressed={variantIndex === index}
                        title={variant.color}
                        className={`h-14 w-12 overflow-hidden border-2 p-0.5 transition ${
                          variantIndex === index
                            ? "border-[#59320E]"
                            : "border-transparent hover:border-[#59320E]/40"
                        }`}
                      >
                        {variant.images?.[0] ? (
                          <img
                            src={variant.images[0]}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="block h-full w-full bg-[#F2EFE6]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              <div className="mt-6">
                <p className="mb-3 text-sm">
                  <span className="font-medium">Size</span>
                  <span className="text-red-700">*</span>
                  <span className="text-[#59320E]/75">
                    {" "}
                    : {selectedSize?.size || "Choose a size"}
                  </span>
                </p>
                <div className="flex flex-wrap gap-3">
                  {sizes.map((size, index) => {
                    const unavailable = Number(size.stock || 0) <= 0;
                    const selected = sizeIndex === index;
                    const left = Number(size.stock || 0);

                    return (
                      <div key={size._id} className="flex flex-col items-center gap-1">
                        <button
                          type="button"
                          disabled={unavailable}
                          onClick={() => {
                            setSizeIndex(index);
                            setQuantity(1);
                            setAdded(false);
                          }}
                          aria-pressed={selected}
                          aria-label={
                            unavailable ? `${size.size}, out of stock` : size.size
                          }
                          className={`flex h-11 min-w-11 items-center justify-center rounded-full border px-3 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through ${
                            selected
                              ? "border-[#59320E] bg-[#59320E] text-[#F2EFE6]"
                              : "border-[#59320E]/25 text-[#59320E] hover:border-[#59320E]"
                          }`}
                        >
                          {size.size}
                        </button>
                        {selected && left > 0 && left <= 5 && (
                          <span className="rounded bg-[#F2EFE6] px-1.5 text-[10px] font-medium text-[#59320E]">
                            {left} left
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-[#59320E]/60">
                  {selectedSize?.sku ? `SKU: ${selectedSize.sku} · ` : ""}
                  <span className={isInStock ? "text-[#2F6B3F]" : "text-red-700"}>
                    {isInStock ? `${stock} available` : "Out of stock"}
                  </span>
                </p>
              </div>
            </div>

            {highlightText && (
              <div className="mt-5 flex items-start gap-3 bg-[#F2EFE6] px-4 py-3 text-sm">
                <Sparkles
                  size={20}
                  strokeWidth={1.4}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <p className="line-clamp-2">{highlightText}</p>
              </div>
            )}

            {/* Trust boxes */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              {TRUST.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-2 border border-[#59320E]/15 px-2 py-4 text-center text-xs sm:text-sm"
                >
                  <Icon size={26} strokeWidth={1.3} aria-hidden="true" />
                  {label}
                </div>
              ))}
            </div>

            {/* Delivery list */}
            <ul className="mt-5 border border-[#59320E]/15 px-4">
              {DELIVERY.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-3 border-b border-dashed border-[#59320E]/20 py-4 text-sm last:border-b-0"
                >
                  <Icon size={22} strokeWidth={1.3} className="shrink-0" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>

            {/* Actions */}
            <div ref={actionsRef} className="mt-6 flex flex-wrap items-stretch gap-3">
              <div className="flex h-12 shrink-0 items-center border border-[#59320E]/25">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="flex h-full w-11 items-center justify-center disabled:opacity-30"
                >
                  <Minus size={14} aria-hidden="true" />
                </button>
                <span className="min-w-8 text-center text-sm tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!isInStock || quantity >= maxQuantity}
                  onClick={() =>
                    setQuantity((value) => Math.min(maxQuantity, value + 1))
                  }
                  className="flex h-full w-11 items-center justify-center disabled:opacity-30"
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isInStock}
                className="flex h-12 min-w-[150px] flex-1 items-center justify-center gap-2 border border-[#59320E] text-sm font-medium text-[#59320E] transition hover:bg-[#59320E]/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {added ? (
                  <Check size={17} aria-hidden="true" />
                ) : (
                  <ShoppingBag size={17} aria-hidden="true" />
                )}
                {added ? "Added to cart" : isInStock ? "Add to cart" : "Out of stock"}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!isInStock}
                className="h-12 min-w-[150px] flex-1 bg-[#59320E] text-sm font-medium text-[#F2EFE6] transition hover:bg-[#7A5A3C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy it now
              </button>
            </div>

            {added && (
              <p role="status" className="mt-3 text-xs text-[#2F6B3F]">
                Added to your shopping cart.
              </p>
            )}

            {/* Feature icons */}
            <ul className="mt-8 grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-5">
              {FEATURES.map(({ icon: Icon, label }) => (
                <li key={label} className="flex flex-col items-center gap-2 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F2EFE6] text-[#59320E] sm:h-16 sm:w-16">
                    <Icon size={26} strokeWidth={1.3} aria-hidden="true" />
                  </span>
                  <span className="text-xs leading-tight sm:text-[13px]">{label}</span>
                </li>
              ))}
            </ul>

            <Accordion
              items={accordionItems}
              openId={openSection}
              onToggle={setOpenSection}
            />

            {/* Why you'll love it */}
            <section className="mt-12" aria-labelledby="love-it-heading">
              <h2
                id="love-it-heading"
                className="mb-6 text-center font-display text-3xl font-semibold"
              >
                Why You&apos;ll Love It
              </h2>
              <ul className="space-y-3">
                {LOVE_IT.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="flex items-center gap-3 border border-[#59320E]/15 px-3 py-3 text-sm"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2EFE6]">
                      <Icon size={18} strokeWidth={1.4} aria-hidden="true" />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-12">
              <ReviewSection productId={product.id} />
            </div>
          </div>
        </section>

        {/* You may also like */}
        {relatedProducts.length > 0 && (
          <section className="mt-16" aria-labelledby="related-heading">
            <h2
              id="related-heading"
              className="mb-6 font-display text-2xl font-semibold uppercase tracking-wide sm:text-3xl"
            >
              You may also like
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <article key={item.id} className="group min-w-0">
                  <Link to={item.to} aria-label={`View ${item.name}`}>
                    <div className="relative overflow-hidden bg-[#F2EFE6]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="aspect-[3/4] w-full" />
                      )}
                      {item.compareAtAUD > item.priceAUD && (
                        <span className="absolute left-2 top-2 rounded-full bg-[#59320E] px-2.5 py-1 text-[10px] font-medium text-[#F2EFE6]">
                          SALE
                        </span>
                      )}
                    </div>
                  </Link>
                  <Link
                    to={item.to}
                    className="mt-3 block line-clamp-1 text-sm text-[#59320E]/80 hover:text-[#59320E]"
                  >
                    {item.name}
                  </Link>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2 text-sm">
                      <span className="font-medium">
                        <Price amountAUD={item.priceAUD} />
                      </span>
                      {item.compareAtAUD > item.priceAUD && (
                        <span className="text-xs text-[#59320E]/50 line-through">
                          <Price amountAUD={item.compareAtAUD} />
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={
                        wishlistIds.includes(item.id)
                          ? `Remove ${item.name} from wishlist`
                          : `Add ${item.name} to wishlist`
                      }
                      aria-pressed={wishlistIds.includes(item.id)}
                      onClick={() => handleRelatedWishlist(item)}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                        wishlistIds.includes(item.id)
                          ? "bg-[#59320E] text-[#F2EFE6]"
                          : "bg-[#59320E] text-[#F2EFE6] hover:bg-[#7A5A3C]"
                      }`}
                    >
                      <Heart
                        size={16}
                        strokeWidth={1.5}
                        fill={wishlistIds.includes(item.id) ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky add-to-cart bar */}
      <div
        aria-hidden={!showSticky}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#59320E]/15 bg-[#F2EFE6] px-3 py-3 shadow-[0_-4px_20px_rgba(89,50,14,0.12)] transition-transform duration-300 motion-reduce:transition-none md:inset-x-auto md:bottom-4 md:left-1/2 md:w-[min(620px,calc(100%-2rem))] md:-translate-x-1/2 md:border md:px-4 ${
          showSticky ? "translate-y-0" : "translate-y-[150%]"
        }`}
      >
        <div className="flex items-center gap-3">
          {mainImage && (
            <img
              src={mainImage}
              alt=""
              className="h-14 w-11 shrink-0 object-cover"
            />
          )}
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium">{product.name}</p>
            <p className="text-xs text-[#59320E]/70">{selectedSize?.size}</p>
            <p className="text-sm font-medium">
              <Price amountAUD={priceAUD} />
            </p>
          </div>
          <button
            type="button"
            tabIndex={showSticky ? 0 : -1}
            onClick={handleAddToCart}
            disabled={!isInStock}
            className="flex h-11 shrink-0 items-center gap-2 bg-[#59320E] px-5 text-sm font-medium text-[#F2EFE6] transition hover:bg-[#7A5A3C] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag size={16} aria-hidden="true" />
            {added ? "Added" : "Add to cart"}
          </button>
        </div>
      </div>

      {/* Zoom viewer */}
      {zoomOpen && mainImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Product image viewer"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#211713]/95 p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            aria-label="Close image viewer"
            onClick={() => setZoomOpen(false)}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/10"
          >
            <X size={24} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Previous image"
            onClick={(event) => {
              event.stopPropagation();
              changeImage(-1);
            }}
            className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-8"
          >
            <ArrowLeft size={21} aria-hidden="true" />
          </button>
          <img
            src={mainImage}
            alt={product.name}
            className="max-h-[88vh] max-w-[85vw] object-contain"
            onClick={(event) => event.stopPropagation()}
          />
          <button
            type="button"
            aria-label="Next image"
            onClick={(event) => {
              event.stopPropagation();
              changeImage(1);
            }}
            className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-8"
          >
            <ArrowRight size={21} aria-hidden="true" />
          </button>
        </div>
      )}
    </main>
  );
}