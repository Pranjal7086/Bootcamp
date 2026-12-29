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

// For routes that stay reachable while logged out (e.g. the homepage's
// public announcements preview) but should still recognize a logged-in
// visitor so their content can be scoped to them. Never blocks the
// request — a missing or invalid token just leaves req.user unset.
export function optionalAuth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return next();
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    // ignore — treat as anonymous
  }
  next();
}
