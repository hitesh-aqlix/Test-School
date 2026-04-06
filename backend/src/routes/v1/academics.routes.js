import { Router } from "express";

import {
  STAFF_MUTABLE_ACADEMICS_KEYS,
  STUDENT_VISIBLE_ACADEMICS_KEYS,
} from "../../constants/academics.js";
import { ROLES } from "../../constants/roles.js";
import {
  createAcademicRecordEntry,
  deactivateAcademicRecordEntry,
  getAcademicCalendarView,
  getAcademicRecord,
  getAcademicRecords,
  getAcademicSummary,
  getStudentAcademicOverview,
  updateAcademicRecordEntry,
  updateAcademicRecordEntryStatus,
} from "../../controllers/academics.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import ApiError from "../../utils/apiError.js";
import {
  academicCalendarQueryValidation,
  academicEntityKeyValidation,
  academicRecordIdValidation,
  createAcademicRecordValidation,
  listAcademicRecordsValidation,
  updateAcademicRecordStatusValidation,
  updateAcademicRecordValidation,
} from "../../validators/academics.validator.js";

const router = Router();

const ensureAcademicReadAccess = (req, _res, next) => {
  if (
    req.user?.role === ROLES.STUDENT &&
    !STUDENT_VISIBLE_ACADEMICS_KEYS.includes(req.params.entityKey)
  ) {
    return next(
      new ApiError(
        403,
        "Students can only access academics data relevant to their own profile.",
      ),
    );
  }

  return next();
};

const ensureAcademicWriteAccess = (req, _res, next) => {
  if (req.user?.role === ROLES.ADMIN) {
    return next();
  }

  if (
    req.user?.role === ROLES.STAFF &&
    STAFF_MUTABLE_ACADEMICS_KEYS.includes(req.params.entityKey)
  ) {
    return next();
  }

  return next(
    new ApiError(
      403,
      "You do not have access to modify this academic setup type.",
    ),
  );
};

router.get(
  "/summary",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  getAcademicSummary,
);

router.get(
  "/calendar",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF, ROLES.STUDENT] }),
  academicCalendarQueryValidation,
  validateRequest,
  getAcademicCalendarView,
);

router.get(
  "/student-view",
  authorize({ roles: [ROLES.STUDENT] }),
  academicCalendarQueryValidation,
  validateRequest,
  getStudentAcademicOverview,
);

router.get(
  "/:entityKey",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF, ROLES.STUDENT] }),
  ensureAcademicReadAccess,
  listAcademicRecordsValidation,
  validateRequest,
  getAcademicRecords,
);

router.post(
  "/:entityKey",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  ensureAcademicWriteAccess,
  createAcademicRecordValidation,
  validateRequest,
  createAcademicRecordEntry,
);

router.get(
  "/:entityKey/:recordId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF, ROLES.STUDENT] }),
  ensureAcademicReadAccess,
  [...academicEntityKeyValidation, ...academicRecordIdValidation],
  validateRequest,
  getAcademicRecord,
);

router.patch(
  "/:entityKey/:recordId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  ensureAcademicWriteAccess,
  updateAcademicRecordValidation,
  validateRequest,
  updateAcademicRecordEntry,
);

router.patch(
  "/:entityKey/:recordId/status",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  ensureAcademicWriteAccess,
  updateAcademicRecordStatusValidation,
  validateRequest,
  updateAcademicRecordEntryStatus,
);

router.delete(
  "/:entityKey/:recordId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  ensureAcademicWriteAccess,
  [...academicEntityKeyValidation, ...academicRecordIdValidation],
  validateRequest,
  deactivateAcademicRecordEntry,
);

export default router;

