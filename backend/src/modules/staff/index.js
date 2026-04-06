import authenticate from "../../middlewares/authenticate.js";
import staffRoutes from "../../routes/v1/staff.routes.js";

const staffModule = {
  key: "staff",
  name: "Staff",
  basePath: "/staff",
  router: staffRoutes,
  middlewares: [authenticate],
};

export default staffModule;
