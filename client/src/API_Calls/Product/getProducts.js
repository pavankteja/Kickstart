import { API_URL } from "config.js";

const toJson = res => (res.ok ? res.json() : Promise.reject(res));

// Product API Calls
export function getProducts() {
  return fetch(`${API_URL}/admin/company`).then(toJson);
}

export function getWishlist(token) {
  return fetch(`${API_URL}/admin/wishlist`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(toJson);
}

export function getProductInfo(productId) {
  return fetch(`${API_URL}/admin/companyInfo?companyId=${encodeURIComponent(productId)}`).then(toJson);
}

export function getTrending() {
  return fetch(`${API_URL}/admin/trending`).then(toJson);
}
