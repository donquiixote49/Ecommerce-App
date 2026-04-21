const globalErrorHandler = (err,req, res, next) => {
  const statusCode = err.cause || 500;
  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    stack: err.stack,
  });
};


export default globalErrorHandler