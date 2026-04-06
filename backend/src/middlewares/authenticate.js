import jwt from "jsonwebtoken";

import env from "../config/env.js";
import User from "../models/User.js";
import ApiError from "../utils/apiError.js";
import { buildSafeUser } from "../utils/userSerializer.js";

const authenticate = async (req, _res, next) => {
  try {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader?.startsWith("Bearer ")) {
      return next(new ApiError(401, "Authentication token is required."));
    }

    const token = authorizationHeader.replace("Bearer ", "").trim();
    const decoded = jwt.verify(token, env.jwtAccessSecret);
    const user = await User.findById(decoded.sub).lean();

    if (!user || user.status !== "active") {
      return next(new ApiError(401, "User account is unavailable."));
    }

    req.user = buildSafeUser(user);
    return next();
  } catch (_error) {
    return next(new ApiError(401, "Invalid or expired authentication token."));
  }
};

export default authenticate;

