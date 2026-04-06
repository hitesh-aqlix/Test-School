import authenticate from "../../middlewares/authenticate.js";
import reportsRoutes from "../../routes/v1/reports.routes.js";

const reportsModule = {
  key: "reports",
  name: "Reports",
  basePath: "/reports",
  router: reportsRoutes,
  middlewares: [authenticate],
};

export default reportsModule;

