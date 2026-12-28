// Comma-separated list of allowed origins, e.g.
// "http://localhost:5173,https://bootcamp-website.vercel.app"
const allowedOrigins = (process.env.CLIENT_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

export const corsOptions = {
  origin(origin, callback) {
    // allow non-browser requests (curl, server-to-server) with no origin
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: origin ${origin} not allowed`));
    }
  },
  credentials: true, // required so the browser sends/receives the JWT cookie
};
