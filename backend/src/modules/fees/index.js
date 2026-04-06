import authenticate from "../../middlewares/authenticate.js";
import feesRoutes from "../../routes/v1/fees.routes.js";

const feesModule = {
  key: "fees",
  name: "Fees",
  basePath: "/fees",
  router: feesRoutes,
  middlewares: [authenticate],
};

export default feesModule;
