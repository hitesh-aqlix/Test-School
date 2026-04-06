import { Router } from "express";
import { ROLES } from "../../constants/roles.js";
import {
  getStudentsReport,
  getStaffReport,
  getAttendanceReport,
  getFeeReport,
  getExamReport,
  getTransportReport,
} from "../../controllers/reports.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  studentReportQueryValidation,
  staffReportQueryValidation,
  attendanceReportQueryValidation,
  feeReportQueryValidation,
  examReportQueryValidation,
  transportReportQueryValidation,
} from "../../validators/reports.validator.js";

const router = Router();

// Reports require admin or staff role
const reportAccess = authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] });

// Student Summary Report
router.get(
  "/students",
  reportAccess,
  studentReportQueryValidation,
  validateRequest,
  getStudentsReport,
);

// Staff Summary Report
router.get(
  "/staff",
  reportAccess,
  staffReportQueryValidation,
  validateRequest,
  getStaffReport,
);

// Attendance Summary Report
router.get(
  "/attendance",
  reportAccess,
  attendanceReportQueryValidation,
  validateRequest,
  getAttendanceReport,
);

// Fee Summary Report
router.get(
  "/fees",
  reportAccess,
  feeReportQueryValidation,
  validateRequest,
  getFeeReport,
);

// Exam Summary Report
router.get(
  "/exams",
  reportAccess,
  examReportQueryValidation,
  validateRequest,
  getExamReport,
);

// Transport Summary Report
router.get(
  "/transport",
  reportAccess,
  transportReportQueryValidation,
  validateRequest,
  getTransportReport,
);

export default router;
