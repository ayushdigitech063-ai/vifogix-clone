// src/services/cartService.js
import api from "./api";

const toError = (error, fallback = "Cart operation failed.") => {
  if (error.response?.data?.message) {
    return new Error(error.response.data.message);
  }
  if (error.request) {
    return new Error("Cannot reach the server. Please check your network connection.");
  }
  return new Error(fallback);
};

/**
 * Get Buyer's Cart
 * Maps to backend: router.get('/', getMyCart) -> GET /v1/cart
 *
 * @returns {Promise<Object>}
 */
export const getMyCart = async () => {
  try {
    const { data } = await api.get("/v1/cart");
    return data;
  } catch (error) {
    throw toError(error, "Failed to fetch cart.");
  }
};

/**
 * Add Item to Cart
 * Maps to backend: router.post('/items', validate(addToCartSchema), addToCart) -> POST /v1/cart/items
 *
 * @param {Object} payload - { websiteId, ... }
 * @returns {Promise<Object>}
 */
export const addToCart = async (payload) => {
  try {
    const { data } = await api.post("/v1/cart/items", payload);
    return data;
  } catch (error) {
    throw toError(error, "Failed to add item to cart.");
  }
};

/**
 * Delete Single Cart Item
 * Maps to backend: router.delete('/items/:itemId', validate(cartItemParamSchema), deleteMyCartItem) -> DELETE /v1/cart/items/:itemId
 *
 * @param {string} itemId
 * @returns {Promise<Object>}
 */
export const deleteMyCartItem = async (itemId, buyerId) => {
  try {
    const { data } = await api.delete(`/v1/cart/items/${itemId}`, {
      data: buyerId ? { buyerId } : undefined,
    });
    return data;
  } catch (error) {
    throw toError(error, "Failed to remove item from cart.");
  }
};

/**
 * Clear / Empty Cart
 * Maps to backend: router.delete('/clear', emptyMyCart) -> DELETE /v1/cart/clear
 *
 * @returns {Promise<Object>}
 */
export const emptyMyCart = async () => {
  try {
    const { data } = await api.delete("/v1/cart/clear");
    return data;
  } catch (error) {
    throw toError(error, "Failed to clear cart.");
  }
};
