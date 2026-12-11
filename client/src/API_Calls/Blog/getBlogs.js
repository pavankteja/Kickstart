import { API_URL } from "config.js";

// Blog API Call
export function getBlogs(currentPage, pageItems) {
  return fetch(`${API_URL}/admin/blog?pageNum=${currentPage}&pageSize=${pageItems}`)
    .then(res => (res.ok ? res : Promise.reject(res)))
    .then(res => res.json());
}
