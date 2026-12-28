import jwt from "jsonwebtoken";

// Phase 3: verifies the JWT from the HTTP-only cookie and attaches
// `req.user = { id, role }`. Stubbed now so routes can already import it.
export function requireAuth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
}
