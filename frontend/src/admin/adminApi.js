import axios from "axios";

// Points at the standalone admin backend in this same project (backend/server.js).
// Override with VITE_API_BASE_URL in frontend/.env if you deploy the backend elsewhere.
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api/admin";

export function getDashboardStats() {
  return axios.get(`${BASE_URL}/dashboard`).then((res) => res.data);
}

export function getUsers(search = "") {
  return axios
    .get(`${BASE_URL}/users`, { params: search ? { search } : {} })
    .then((res) => res.data);
}

export function getUserDetails(userId) {
  return axios.get(`${BASE_URL}/users/${userId}`).then((res) => res.data);
}

export function deleteUser(userId) {
  return axios.delete(`${BASE_URL}/users/${userId}`).then((res) => res.data);
}

export function getOrders({ status = "", search = "" } = {}) {
  const params = {};
  if (status) params.status = status;
  if (search) params.search = search;

  return axios
    .get(`${BASE_URL}/orders`, { params })
    .then((res) => res.data);
}

export function getOrderDetails(orderId) {
  return axios.get(`${BASE_URL}/orders/${orderId}`).then((res) => res.data);
}

export function updateOrderStatus(orderId, status) {
  return axios
    .put(`${BASE_URL}/orders/${orderId}/status`, { status })
    .then((res) => res.data);
}

export const ORDER_STATUSES = [
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];