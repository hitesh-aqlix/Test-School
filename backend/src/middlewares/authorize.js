import { isSchoolAdminRole } from "../constants/roles.js";
import ApiError from "../utils/apiError.js";

const authorize =
  ({ roles = [], permissions = [] } = {}) =>
  (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication is required."));
    }

    const isAdmin = isSchoolAdminRole(req.user.role);
    const hasRole = roles.length === 0 || roles.includes(req.user.role);
    const hasPermissions =
      permissions.length === 0 ||
      permissions.every((permission) =>
        (req.user.permissions ?? []).includes(permission),
      );

    if (!isAdmin && !hasRole) {
      return next(
        new ApiError(403, "You do not have access to this resource."),
      );
    }

    if (!isAdmin && !hasPermissions) {
      return next(
        new ApiError(403, "You do not have the required permissions."),
      );
    }

    return next();
  };

export default authorize;
