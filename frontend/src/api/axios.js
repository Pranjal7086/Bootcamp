import axios from "axios";

// Backend base URL. Defaults to a same-origin "/api" path, which Vercel
// (see vercel.json) and the local Vite dev server (see vite.config.js)
// both proxy through to the real backend. This matters: some browsers
// (Safari, Brave, and Chrome with strict privacy settings) block the
// auth cookie when the frontend and backend are on different domains,
// since it's then a "third-party" cookie. Routing through the same
// origin as the frontend avoids that entirely. Set VITE_API_URL to
// override (e.g. for a preview deploy without its own proxy rule).
const baseURL = import.meta.env.VITE_API_URL || "/api";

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
