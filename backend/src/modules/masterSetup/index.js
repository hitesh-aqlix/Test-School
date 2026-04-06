import authenticate from "../../middlewares/authenticate.js";
import masterSetupRoutes from "../../routes/v1/masterSetup.routes.js";

const masterSetupModule = {
  key: "master-setup",
  name: "Master Setup",
  basePath: "/master-setup",
  router: masterSetupRoutes,
  middlewares: [authenticate],
};

export default masterSetupModule;
