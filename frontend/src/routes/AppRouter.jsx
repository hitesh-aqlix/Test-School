import { BrowserRouter, Route, Routes } from "react-router-dom";

import DashboardLayout from "../layouts/dashboard/DashboardLayout";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";
import UnauthorizedPage from "../pages/UnauthorizedPage";
import GuestRoute from "./guards/GuestRoute";
import ProtectedRoute from "./guards/ProtectedRoute";
import RoleLandingRoute from "./guards/RoleLandingRoute";
import { privateAppRoutes } from "./routeConfig";

const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RoleLandingRoute />} />
        {privateAppRoutes.map((route) => (
          <Route
            key={route.key}
            path={route.path}
            element={
              <ProtectedRoute
                allowedRoles={route.allowedRoles ?? route.roles}
                requiredPermissions={route.requiredPermissions}
              >
                <route.Component page={route} />
              </ProtectedRoute>
            }
          />
        ))}
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </BrowserRouter>
);

export default AppRouter;
