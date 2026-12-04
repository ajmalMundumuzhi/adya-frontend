
import api from "./api";

function normalizeImage(image) {
  if (typeof image === "string") {
    return image.trim();
  }

  if (image && typeof image === "object") {
    const value =
      image.imageUrl ||
      image.url ||
      image.secure_url ||
      image.path ||
      "";

    return typeof value === "string" ? value.trim() : "";
  }

  return "";
}

function normalizeVariant(variant = {}) {
  return {
    ...variant,
    images: Array.isArray(variant.images)
      ? variant.images.map(normalizeImage).filter(Boolean)
      : [],
    sizes: Array.isArray(variant.sizes) ? variant.sizes : [],
  };
}

function formatStorefrontProduct(product) {
  if (!product || product.isActive === false) {
    return null;
  }

  const activeVariants = Array.isArray(product.variants)
    ? product.variants
        .map(normalizeVariant)
        .filter((variant) => variant.isActive !== false)
    : [];

  const availableSizes = activeVariants.flatMap((variant) =>
    variant.sizes
      .filter((size) => size.isActive !== false)
      .map((size) => ({
        ...size,
        variantId: variant._id,
      }))
  );

  const pricedSizes = availableSizes.filter((size) => {
    if (
      size.price === null ||
      size.price === undefined ||
      size.price === ""
    ) {
      return false;
    }

    const price = Number(size.price);
    return Number.isFinite(price) && price >= 0;
  });

  const lowestPricedSize = pricedSizes.reduce((lowest, size) => {
    if (!lowest || Number(size.price) < Number(lowest.price)) {
      return size;
    }

    return lowest;
  }, null);

  const images = activeVariants.flatMap((variant) =>
    variant.images
  );

  const productImages = Array.isArray(product.images)
    ? product.images.map(normalizeImage).filter(Boolean)
    : [];

  const allImages = [
    ...images,
    ...productImages,
    normalizeImage(product.imageUrl),
    normalizeImage(product.image),
    normalizeImage(product.imagePath),
  ].filter(Boolean);

  const uniqueImages = [...new Set(allImages)];

  const stock = availableSizes.reduce(
    (total, size) => total + Math.max(0, Number(size.stock) || 0),
    0
  );

  return {
    ...product,
    id: product._id || product.id,
    price:
      lowestPricedSize !== null
        ? Number(lowestPricedSize.price)
        : product.price != null && Number.isFinite(Number(product.price))
          ? Number(product.price)
          : null,
    compareAtPrice:
      lowestPricedSize?.compareAtPrice != null
        ? Number(lowestPricedSize.compareAtPrice)
        : product.compareAtPrice != null
          ? Number(product.compareAtPrice)
          : null,
    image: uniqueImages[0] || "",
    imagePath: uniqueImages[0] || "",
    images: uniqueImages,
    stock,
    variants: activeVariants,
    sizes: availableSizes,
    to: `/product/${product.slug || product._id || product.id}`,
  };
}

function formatProductList(products = []) {
  if (!Array.isArray(products)) {
    return [];
  }

  return products
    .map(formatStorefrontProduct)
    .filter(Boolean);
}

function unwrapCategories(response) {
  const payload = response?.data;

  if (!payload) {
    return [];
  }

  if (Array.isArray(payload.data)) {
    return payload.data;
  }

  if (Array.isArray(payload.categories)) {
    return payload.categories;
  }

  if (Array.isArray(payload)) {
    return payload;
  }

  return [];
}

export async function getProducts(params = {}) {
  const response = await api.get("/products", {
    params: {
      ...params,
      isActive: true,
    },
  });

  return formatProductList(response.data?.products || []);
}

export async function getProductById(id) {
  const response = await api.get(`/products/${id}`);

  if (!response.data?.success || !response.data?.product) {
    throw new Error(
      response.data?.message || "Unable to load product"
    );
  }

  return formatStorefrontProduct(response.data.product);
}

export async function getCategories() {
  const response = await api.get("/categories", {
    params: {
      includeInactive: false,
    },
  });

  if (response.data?.success === false) {
    throw new Error(
      response.data?.message || "Unable to load categories"
    );
  }

  return unwrapCategories(response).filter(
    (category) => category && category.isActive !== false
  );
}

export async function getOffers() {
  const response = await api.get("/offers");
  return response.data;
}

export async function getProductsPage(params = {}) {
  const response = await api.get("/products", {
    params: {
      ...params,
      isActive: true,
    },
  });

  const pagination = response.data?.pagination || {};
  const products = formatProductList(response.data?.products || []);

  return {
    ...response.data,
    products,
    total: pagination.total ?? products.length,
    pages: pagination.totalPages ?? 1,
  };
}
