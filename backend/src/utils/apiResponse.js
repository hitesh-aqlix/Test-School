export const sendSuccess = (
  res,
  { statusCode = 200, message = "Request successful.", data = null, meta = null },
) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
    meta: meta ?? undefined,
  });
};

export const apiResponse = {
  success: (message, data = null, statusCode = 200, meta = null) => ({
    statusCode,
    message,
    data,
    meta,
  }),
};

