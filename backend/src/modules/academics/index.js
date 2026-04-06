import { Router } from "express";
import authenticate from "../../middlewares/authenticate.js";
import academicSessionRoutes from "../../routes/v1/academicSession.routes.js";
import classRoutes from "../../routes/v1/class.routes.js";
import sectionRoutes from "../../routes/v1/section.routes.js";

const router = Router();

// Mount academic session routes
router.use("/sessions", academicSessionRoutes);

// Mount class routes
router.use("/classes", classRoutes);

// Mount section routes
router.use("/sections", sectionRoutes);

const academicsModule = {
  key: "academics",
  name: "Academics",
  basePath: "/academics",
  router,
  middlewares: [authenticate],
};

export default academicsModule;
