/**
 * Application error with an explicit HTTP status code for centralized handling.
 */
class AppError extends Error {
  /**
   * @param {number} statusCode
   * @param {string} message
   */
  constructor(statusCode, message) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

/**
 * Centralized Express error-handling middleware.
 * Ensures consistent JSON error payloads without exposing stack traces in production.
 */
function errorMiddleware(err, req, res, _next) {
  const isMalformedJson =
    err instanceof SyntaxError && err.status === 400 && 'body' in err;

  if (isMalformedJson) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload'
    });
  }

  const statusCode =
    Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode < 600
      ? err.statusCode
      : 500;

  const isServerError = statusCode >= 500;
  const isProduction = process.env.NODE_ENV === 'production';

  if (isServerError && process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  const message =
    isServerError && isProduction
      ? 'Internal server error'
      : err.message || 'Internal server error';

  return res.status(statusCode).json({
    success: false,
    message
  });
}

module.exports = {
  AppError,
  errorMiddleware
};
