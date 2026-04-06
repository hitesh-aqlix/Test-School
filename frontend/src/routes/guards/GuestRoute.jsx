import { Navigate } from "react-router-dom";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import useAuth from "../../hooks/useAuth";
import { getDefaultRouteForRole } from "../../constants/navigation/navigationConfig";

const GuestRoute = ({ children }) => {
  const { user, isInitialized } = useAuth();

  if (!isInitialized) {
    return <FullScreenLoader />;
  }

  if (user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return children;
};

export default GuestRoute;

