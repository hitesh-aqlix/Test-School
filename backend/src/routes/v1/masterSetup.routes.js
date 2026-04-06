import { Router } from "express";

import { ROLES } from "../../constants/roles.js";
import {
  createMasterSetupRecord,
  deactivateMasterSetupRecord,
  getMasterSetupRecord,
  getMasterSetupRecords,
  updateMasterSetupRecord,
  updateMasterSetupRecordStatus,
} from "../../controllers/masterSetup.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  createMasterRecordValidation,
  listMasterRecordsValidation,
  masterKeyValidation,
  masterRecordIdValidation,
  updateMasterRecordStatusValidation,
  updateMasterRecordValidation,
} from "../../validators/masterSetup.validator.js";

const router = Router();

router.get(
  "/:masterKey",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  listMasterRecordsValidation,
  validateRequest,
  getMasterSetupRecords,
);

router.post(
  "/:masterKey",
  authorize({ roles: [ROLES.ADMIN] }),
  createMasterRecordValidation,
  validateRequest,
  createMasterSetupRecord,
);

router.get(
  "/:masterKey/:recordId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  [...masterKeyValidation, ...masterRecordIdValidation],
  validateRequest,
  getMasterSetupRecord,
);

router.patch(
  "/:masterKey/:recordId",
  authorize({ roles: [ROLES.ADMIN] }),
  updateMasterRecordValidation,
  validateRequest,
  updateMasterSetupRecord,
);

router.patch(
  "/:masterKey/:recordId/status",
  authorize({ roles: [ROLES.ADMIN] }),
  updateMasterRecordStatusValidation,
  validateRequest,
  updateMasterSetupRecordStatus,
);

router.delete(
  "/:masterKey/:recordId",
  authorize({ roles: [ROLES.ADMIN] }),
  [...masterKeyValidation, ...masterRecordIdValidation],
  validateRequest,
  deactivateMasterSetupRecord,
);

export default router;
