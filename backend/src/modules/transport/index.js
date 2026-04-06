import authenticate from "../../middlewares/authenticate.js";
import transportRoutes from "../../routes/v1/transport.routes.js";

const transportModule = {
  key: "transport",
  name: "Transport",
  basePath: "/transport",
  router: transportRoutes,
  middlewares: [authenticate],
};

export default transportModule;
