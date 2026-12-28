// Centralized error handler — controllers can `next(err)` or throw inside
// async route handlers wrapped with asyncHandler (utils/asyncHandler.js).
export function notFound(req, res, next) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Multer (file upload) errors and mongoose validation errors are the
  // client's fault, not a server failure — surface them as 400.
  const isClientError =
    err.name === "MulterError" ||
    err.name === "ValidationError" ||
    err.message === "Unsupported file type";
  const isDuplicateKey = err.code === 11000;
  const status = err.statusCode || (isClientError || isDuplicateKey ? 400 : 500);
  const message = isDuplicateKey
    ? `${Object.keys(err.keyPattern || {})[0] || "Field"} already in use`
    : err.message || "Internal server error";

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
}
