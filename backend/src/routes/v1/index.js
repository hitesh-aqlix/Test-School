import { Router } from "express";

import { activeModules } from "../../modules/index.js";

const router = Router();

activeModules.forEach((module) => {
  router.use(module.basePath, ...module.middlewares, module.router);
});

export default router;
