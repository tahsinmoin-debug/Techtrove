import axios from "axios";

// base URL comes from .env (Vite)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:5174"
});

// simple helper
export const get = (path, params) => api.get(path, { params });
export default api;
