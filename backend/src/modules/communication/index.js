import authenticate from "../../middlewares/authenticate.js";
import communicationRoutes from "../../routes/v1/communication.routes.js";

const communicationModule = {
  key: "communication",
  name: "Communication",
  basePath: "/communication",
  router: communicationRoutes,
  middlewares: [authenticate],
};

export default communicationModule;
