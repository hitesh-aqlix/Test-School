import { Router } from "express";

import {
  createStaffRecord,
  deactivateStaffRecord,
  getMyStaffRecord,
  getStaff,
  getStaffRecord,
  updateStaffRecord,
  updateStaffRecordStatus,
} from "../../controllers/staff.controller.js";
import { ROLES } from "../../constants/roles.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  createStaffValidation,
  listStaffValidation,
  staffIdValidation,
  updateStaffStatusValidation,
  updateStaffValidation,
} from "../../validators/staff.validator.js";

const router = Router();

router.get(
  "/me",
  authorize({ roles: [ROLES.STAFF] }),
  getMyStaffRecord,
);

router.get(
  "/",
  authorize({ roles: [ROLES.ADMIN] }),
  listStaffValidation,
  validateRequest,
  getStaff,
);
router.post(
  "/",
  authorize({ roles: [ROLES.ADMIN] }),
  createStaffValidation,
  validateRequest,
  createStaffRecord,
);
router.get(
  "/:staffId",
  authorize({ roles: [ROLES.ADMIN] }),
  staffIdValidation,
  validateRequest,
  getStaffRecord,
);
router.patch(
  "/:staffId",
  authorize({ roles: [ROLES.ADMIN] }),
  staffIdValidation,
  updateStaffValidation,
  validateRequest,
  updateStaffRecord,
);
router.patch(
  "/:staffId/status",
  authorize({ roles: [ROLES.ADMIN] }),
  updateStaffStatusValidation,
  validateRequest,
  updateStaffRecordStatus,
);
router.delete(
  "/:staffId",
  authorize({ roles: [ROLES.ADMIN] }),
  staffIdValidation,
  validateRequest,
  deactivateStaffRecord,
);

export default router;
