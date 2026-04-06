import authenticate from "../../middlewares/authenticate.js";
import schoolProfileRoutes from "../../routes/v1/schoolProfile.routes.js";

const schoolProfileModule = {
  key: "schoolProfile",
  name: "School Profile",
  basePath: "/school-profile",
  router: schoolProfileRoutes,
  middlewares: [authenticate],
};

export default schoolProfileModule;
