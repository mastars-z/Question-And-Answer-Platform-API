
// Handle requests to routes that do not exist
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

// Centralized error handling middleware
export const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;

  console.error("API Error:", error);

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error"
        : error.message,
  });
};
