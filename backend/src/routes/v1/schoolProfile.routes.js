import { Router } from "express";

import {
  createSchoolProfileRecord,
  deactivateSchoolProfileRecord,
  getCurrentSchoolProfileRecord,
  getSchoolProfileRecord,
  updateSchoolProfileRecord,
  updateSchoolProfileRecordStatus,
} from "../../controllers/schoolProfile.controller.js";
import { ROLES } from "../../constants/roles.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  createSchoolProfileValidation,
  schoolProfileIdValidation,
  updateSchoolProfileStatusValidation,
  updateSchoolProfileValidation,
} from "../../validators/schoolProfile.validator.js";

const router = Router();

router.get(
  "/",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  getCurrentSchoolProfileRecord,
);
router.post(
  "/",
  authorize({ roles: [ROLES.ADMIN] }),
  createSchoolProfileValidation,
  validateRequest,
  createSchoolProfileRecord,
);
router.get(
  "/:schoolProfileId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  schoolProfileIdValidation,
  validateRequest,
  getSchoolProfileRecord,
);
router.patch(
  "/:schoolProfileId",
  authorize({ roles: [ROLES.ADMIN] }),
  schoolProfileIdValidation,
  updateSchoolProfileValidation,
  validateRequest,
  updateSchoolProfileRecord,
);
router.patch(
  "/:schoolProfileId/status",
  authorize({ roles: [ROLES.ADMIN] }),
  updateSchoolProfileStatusValidation,
  validateRequest,
  updateSchoolProfileRecordStatus,
);
router.delete(
  "/:schoolProfileId",
  authorize({ roles: [ROLES.ADMIN] }),
  schoolProfileIdValidation,
  validateRequest,
  deactivateSchoolProfileRecord,
);

export default router;
