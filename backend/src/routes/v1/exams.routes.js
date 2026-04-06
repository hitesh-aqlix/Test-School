import { Router } from "express";

import { PERMISSIONS } from "../../constants/permissions.js";
import { ROLES } from "../../constants/roles.js";
import {
  addExamSchedule,
  editExamSchedule,
  editExamScheduleStatus,
  getClassResultListing,
  getExamModuleSummary,
  getExamResult,
  getExamSchedule,
  getExamSchedules,
  getMarksRegister,
  getMyResultListing,
  getStudentResultListing,
  removeExamSchedule,
  saveMarksRegister,
} from "../../controllers/exams.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  classResultsListValidation,
  examScheduleBodyValidation,
  examScheduleIdValidation,
  examScheduleListValidation,
  examScheduleStatusValidation,
  marksRegisterBodyValidation,
  resultIdValidation,
  resultStudentIdValidation,
} from "../../validators/exams.validator.js";

const router = Router();

router.get(
  "/summary",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.EXAMS_READ],
  }),
  validateRequest,
  getExamModuleSummary,
);

router.get(
  "/schedules",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.EXAMS_READ],
  }),
  examScheduleListValidation,
  validateRequest,
  getExamSchedules,
);

router.post(
  "/schedules",
  authorize({
    roles: [ROLES.ADMIN],
  }),
  examScheduleBodyValidation,
  validateRequest,
  addExamSchedule,
);

router.get(
  "/schedules/:scheduleId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.EXAMS_READ],
  }),
  examScheduleIdValidation,
  validateRequest,
  getExamSchedule,
);

router.patch(
  "/schedules/:scheduleId",
  authorize({
    roles: [ROLES.ADMIN],
  }),
  [...examScheduleIdValidation, ...examScheduleBodyValidation],
  validateRequest,
  editExamSchedule,
);

router.patch(
  "/schedules/:scheduleId/status",
  authorize({
    roles: [ROLES.ADMIN],
  }),
  examScheduleStatusValidation,
  validateRequest,
  editExamScheduleStatus,
);

router.delete(
  "/schedules/:scheduleId",
  authorize({
    roles: [ROLES.ADMIN],
  }),
  examScheduleIdValidation,
  validateRequest,
  removeExamSchedule,
);

router.get(
  "/schedules/:scheduleId/marks",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.EXAMS_MARKS_ENTRY],
  }),
  examScheduleIdValidation,
  validateRequest,
  getMarksRegister,
);

router.put(
  "/schedules/:scheduleId/marks",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.EXAMS_MARKS_ENTRY],
  }),
  marksRegisterBodyValidation,
  validateRequest,
  saveMarksRegister,
);

router.get(
  "/results/class",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.EXAMS_READ],
  }),
  classResultsListValidation,
  validateRequest,
  getClassResultListing,
);

router.get(
  "/results/students/:studentId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.EXAMS_READ],
  }),
  resultStudentIdValidation,
  validateRequest,
  getStudentResultListing,
);

router.get(
  "/results/me",
  authorize({ roles: [ROLES.STUDENT] }),
  validateRequest,
  getMyResultListing,
);

router.get(
  "/results/me/:resultId",
  authorize({ roles: [ROLES.STUDENT] }),
  resultIdValidation,
  validateRequest,
  getExamResult,
);

router.get(
  "/results/:resultId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.EXAMS_READ],
  }),
  resultIdValidation,
  validateRequest,
  getExamResult,
);

export default router;
