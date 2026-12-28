import axios from "axios";

// Backend base URL. Set VITE_API_URL in a .env file for each environment
// (e.g. http://localhost:5000/api in dev, the Render URL in production).
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL,
  withCredentials: true, // send the HTTP-only JWT cookie on every request
  headers: {
    "Content-Type": "application/json",
  },
});

// Centralized response handling: surface a consistent error shape to callers.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export default api;
