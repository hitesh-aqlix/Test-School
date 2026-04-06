import { Router } from "express";

import { ROLES } from "../../constants/roles.js";
import {
  getAbsentStudents,
  getAttendanceSummary,
  getMyAttendance,
  getStaffAttendanceHistoryRecord,
  getStaffAttendanceRecords,
  getStaffRegister,
  getStudentAttendanceHistoryRecord,
  getStudentAttendanceRecords,
  getStudentRegister,
  markStaffRegister,
  markStudentRegister,
} from "../../controllers/attendance.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  absentListValidation,
  attendanceSummaryValidation,
  listStaffAttendanceValidation,
  listStudentAttendanceValidation,
  markStaffAttendanceValidation,
  markStudentAttendanceValidation,
  selfStudentAttendanceValidation,
  staffAttendanceHistoryValidation,
  staffAttendanceRegisterValidation,
  studentAttendanceHistoryValidation,
  studentAttendanceRegisterValidation,
} from "../../validators/attendance.validator.js";

const router = Router();

router.get(
  "/summary",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  attendanceSummaryValidation,
  validateRequest,
  getAttendanceSummary,
);

router.get(
  "/students/register",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  studentAttendanceRegisterValidation,
  validateRequest,
  getStudentRegister,
);

router.post(
  "/students/register",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  markStudentAttendanceValidation,
  validateRequest,
  markStudentRegister,
);

router.get(
  "/students/absent-list",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  absentListValidation,
  validateRequest,
  getAbsentStudents,
);

router.get(
  "/students/me",
  authorize({ roles: [ROLES.STUDENT] }),
  selfStudentAttendanceValidation,
  validateRequest,
  getMyAttendance,
);

router.get(
  "/students/history/:studentId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  studentAttendanceHistoryValidation,
  validateRequest,
  getStudentAttendanceHistoryRecord,
);

router.get(
  "/students",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  listStudentAttendanceValidation,
  validateRequest,
  getStudentAttendanceRecords,
);

router.get(
  "/staff/register",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  staffAttendanceRegisterValidation,
  validateRequest,
  getStaffRegister,
);

router.post(
  "/staff/register",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  markStaffAttendanceValidation,
  validateRequest,
  markStaffRegister,
);

router.get(
  "/staff/history/:staffId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  staffAttendanceHistoryValidation,
  validateRequest,
  getStaffAttendanceHistoryRecord,
);

router.get(
  "/staff",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  listStaffAttendanceValidation,
  validateRequest,
  getStaffAttendanceRecords,
);

export default router;
