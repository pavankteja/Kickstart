import { API_URL } from "config.js";

// Testimonial API Call
export function getPricingTestinomials() {
  return fetch(`${API_URL}/admin/pricingTestinomial`)
    .then(res => (res.ok ? res : Promise.reject(res)))
    .then(res => res.json());
}
