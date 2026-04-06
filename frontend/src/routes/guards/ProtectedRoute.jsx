import { Navigate, useLocation } from "react-router-dom";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import useAuth from "../../hooks/useAuth";
import { isSchoolAdminRole } from "../../constants/roles";

const ProtectedRoute = ({
  children,
  allowedRoles = [],
  requiredPermissions = [],
}) => {
  const { user, isInitialized } = useAuth();
  const location = useLocation();

  if (!isInitialized) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (
    !isSchoolAdminRole(user.role) &&
    requiredPermissions.length > 0 &&
    !requiredPermissions.every(
      (permission) =>
        (user.permissions ?? []).includes(permission) ||
        (user.permissions ?? []).includes("*"),
    )
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
