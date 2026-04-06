export const getApiErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) =>
  error.response?.data?.message ??
  error.response?.data?.errors?.issues?.[0]?.msg ??
  error.message ??
  fallback;

