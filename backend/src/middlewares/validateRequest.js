import { validationResult } from "express-validator";

import ApiError from "../utils/apiError.js";

const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    next();
    return;
  }

  next(
    new ApiError(422, "Request validation failed.", {
      issues: errors.array(),
    }),
  );
};

export default validateRequest;

