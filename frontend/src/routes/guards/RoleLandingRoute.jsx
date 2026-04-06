import { Navigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth";
import { getDefaultRouteForRole } from "../../constants/navigation/navigationConfig";

const RoleLandingRoute = () => {
  const { user } = useAuth();
  return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
};

export default RoleLandingRoute;

