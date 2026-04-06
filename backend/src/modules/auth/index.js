import authRoutes from "../../routes/v1/auth.routes.js";

const authModule = {
  key: "auth",
  name: "Authentication",
  basePath: "/auth",
  router: authRoutes,
  middlewares: [],
};

export default authModule;

