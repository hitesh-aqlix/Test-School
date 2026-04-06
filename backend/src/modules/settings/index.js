import authenticate from "../../middlewares/authenticate.js";
import settingsRoutes from "../../routes/v1/settings.routes.js";

const settingsModule = {
  key: "settings",
  name: "Settings & Audit",
  basePath: "/settings",
  router: settingsRoutes,
  middlewares: [authenticate],
};

export default settingsModule;