import { Router } from "express";

import { ROLES } from "../../constants/roles.js";
import {
  createClassTimetableRecord,
  createPeriodMasterRecord,
  deactivateClassTimetableRecord,
  deactivatePeriodMasterRecord,
  getClassTimetableRecord,
  getClassTimetableRecords,
  getMyStudentTimetable,
  getMyTeacherTimetable,
  getPeriodMasterRecord,
  getPeriodMasterRecords,
  getTeacherTimetableRecords,
  getTimetableModuleSummary,
  updateClassTimetableRecord,
  updateClassTimetableRecordStatus,
  updatePeriodMasterRecord,
  updatePeriodMasterRecordStatus,
} from "../../controllers/timetable.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  createClassTimetableValidation,
  createPeriodMasterValidation,
  listClassTimetablesValidation,
  listPeriodMastersValidation,
  periodIdValidation,
  teacherTimetableViewValidation,
  timetableIdValidation,
  updateClassTimetableValidation,
  updatePeriodMasterValidation,
  updateTimetableRecordStatusValidation,
} from "../../validators/timetable.validator.js";

const router = Router();

router.get(
  "/summary",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  validateRequest,
  getTimetableModuleSummary,
);

router.get(
  "/periods",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  listPeriodMastersValidation,
  validateRequest,
  getPeriodMasterRecords,
);

router.post(
  "/periods",
  authorize({ roles: [ROLES.ADMIN] }),
  createPeriodMasterValidation,
  validateRequest,
  createPeriodMasterRecord,
);

router.get(
  "/periods/:periodId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  periodIdValidation,
  validateRequest,
  getPeriodMasterRecord,
);

router.patch(
  "/periods/:periodId",
  authorize({ roles: [ROLES.ADMIN] }),
  updatePeriodMasterValidation,
  validateRequest,
  updatePeriodMasterRecord,
);

router.patch(
  "/periods/:periodId/status",
  authorize({ roles: [ROLES.ADMIN] }),
  [...periodIdValidation, ...updateTimetableRecordStatusValidation],
  validateRequest,
  updatePeriodMasterRecordStatus,
);

router.delete(
  "/periods/:periodId",
  authorize({ roles: [ROLES.ADMIN] }),
  periodIdValidation,
  validateRequest,
  deactivatePeriodMasterRecord,
);

router.get(
  "/class",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  listClassTimetablesValidation,
  validateRequest,
  getClassTimetableRecords,
);

router.post(
  "/class",
  authorize({ roles: [ROLES.ADMIN] }),
  createClassTimetableValidation,
  validateRequest,
  createClassTimetableRecord,
);

router.get(
  "/class/:timetableId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  timetableIdValidation,
  validateRequest,
  getClassTimetableRecord,
);

router.patch(
  "/class/:timetableId",
  authorize({ roles: [ROLES.ADMIN] }),
  updateClassTimetableValidation,
  validateRequest,
  updateClassTimetableRecord,
);

router.patch(
  "/class/:timetableId/status",
  authorize({ roles: [ROLES.ADMIN] }),
  [...timetableIdValidation, ...updateTimetableRecordStatusValidation],
  validateRequest,
  updateClassTimetableRecordStatus,
);

router.delete(
  "/class/:timetableId",
  authorize({ roles: [ROLES.ADMIN] }),
  timetableIdValidation,
  validateRequest,
  deactivateClassTimetableRecord,
);

router.get(
  "/teachers/me",
  authorize({ roles: [ROLES.STAFF] }),
  teacherTimetableViewValidation,
  validateRequest,
  getMyTeacherTimetable,
);

router.get(
  "/teachers",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  teacherTimetableViewValidation,
  validateRequest,
  getTeacherTimetableRecords,
);

router.get(
  "/students/me",
  authorize({ roles: [ROLES.STUDENT] }),
  validateRequest,
  getMyStudentTimetable,
);

export default router;
