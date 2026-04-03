// 404 handler for unknown API routes
export function apiNotFoundHandler(req, res, _next) {
  res.status(404).json({
    message: `API route not found: ${req.originalUrl}`,
  });
}

// General 404 handler (for development root route)
export function notFoundHandler(req, res, _next) {
  res.status(404).json({
    message: `Route not found: ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(statusCode).json({
    message,
  });
}

