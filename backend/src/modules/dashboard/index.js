import authenticate from "../../middlewares/authenticate.js";
import dashboardRoutes from "../../routes/v1/dashboard.routes.js";

const dashboardModule = {
  key: "dashboard",
  name: "Dashboard",
  basePath: "/dashboard",
  router: dashboardRoutes,
  middlewares: [authenticate],
};

export default dashboardModule;

