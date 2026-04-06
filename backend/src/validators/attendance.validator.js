import { body, param, query } from "express-validator";

import {
  STAFF_ATTENDANCE_STATUSES,
  STUDENT_ATTENDANCE_STATUSES,
} from "../constants/attendance.js";

const stringBodyField = (field, label, { required = false, max = 200 } = {}) => {
  let validator = body(field).trim();

  if (required) {
    validator = validator.notEmpty().withMessage(`${label} is required.`);
  } else {
    validator = validator.optional({ nullable: true });
  }

  return validator
    .isString()
    .withMessage(`${label} must be a string.`)
    .isLength({ max })
    .withMessage(`${label} must be ${max} characters or fewer.`);
};

const stringQueryField = (field, label, { max = 200 } = {}) =>
  query(field)
    .optional()
    .isString()
    .withMessage(`${label} must be a string.`)
    .isLength({ max })
    .withMessage(`${label} must be ${max} characters or fewer.`);

const dateQueryField = (field, label) =>
  query(field)
    .optional()
    .isISO8601()
    .withMessage(`${label} must be a valid date.`);

const monthYearQueryValidation = [
  query("month")
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage("Month must be between 1 and 12."),
  query("year")
    .optional()
    .isInt({ min: 2000, max: 2100 })
    .withMessage("Year must be between 2000 and 2100."),
];

export const attendanceSummaryValidation = [
  dateQueryField("date", "Attendance date"),
  stringQueryField("className", "Class name", { max: 80 }),
  stringQueryField("section", "Section", { max: 40 }),
];

export const studentAttendanceRegisterValidation = [
  query("date")
    .optional()
    .isISO8601()
    .withMessage("Attendance date must be valid."),
  query("className")
    .notEmpty()
    .withMessage("Class name is required.")
    .isString()
    .withMessage("Class name must be a string."),
  query("section")
    .notEmpty()
    .withMessage("Section is required.")
    .isString()
    .withMessage("Section must be a string."),
];

export const markStudentAttendanceValidation = [
  body("date")
    .notEmpty()
    .withMessage("Attendance date is required.")
    .isISO8601()
    .withMessage("Attendance date must be valid."),
  stringBodyField("className", "Class name", {
    required: true,
    max: 80,
  }),
  stringBodyField("section", "Section", {
    required: true,
    max: 40,
  }),
  body("entries")
    .isArray({ min: 1 })
    .withMessage("Entries must be a non-empty array."),
  body("entries.*.studentId")
    .isMongoId()
    .withMessage("Student id must be valid."),
  body("entries.*.attendanceStatus")
    .isIn(STUDENT_ATTENDANCE_STATUSES)
    .withMessage("Student attendance status is invalid."),
  stringBodyField("entries.*.remarks", "Remarks", { max: 300 }),
];

export const listStudentAttendanceValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  stringQueryField("className", "Class name", { max: 80 }),
  stringQueryField("section", "Section", { max: 40 }),
  query("studentId")
    .optional()
    .isMongoId()
    .withMessage("Student id must be valid."),
  query("status")
    .optional()
    .isIn(STUDENT_ATTENDANCE_STATUSES)
    .withMessage("Student attendance status is invalid."),
  dateQueryField("date", "Attendance date"),
  ...monthYearQueryValidation,
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const studentAttendanceHistoryValidation = [
  param("studentId").isMongoId().withMessage("Student id must be valid."),
  ...monthYearQueryValidation,
];

export const selfStudentAttendanceValidation = [...monthYearQueryValidation];

export const absentListValidation = [
  dateQueryField("date", "Attendance date"),
  stringQueryField("className", "Class name", { max: 80 }),
  stringQueryField("section", "Section", { max: 40 }),
];

export const staffAttendanceRegisterValidation = [
  query("date")
    .optional()
    .isISO8601()
    .withMessage("Attendance date must be valid."),
];

export const markStaffAttendanceValidation = [
  body("date")
    .notEmpty()
    .withMessage("Attendance date is required.")
    .isISO8601()
    .withMessage("Attendance date must be valid."),
  body("entries")
    .isArray({ min: 1 })
    .withMessage("Entries must be a non-empty array."),
  body("entries.*.staffId")
    .isMongoId()
    .withMessage("Staff id must be valid."),
  body("entries.*.attendanceStatus")
    .isIn(STAFF_ATTENDANCE_STATUSES)
    .withMessage("Staff attendance status is invalid."),
  stringBodyField("entries.*.remarks", "Remarks", { max: 300 }),
];

export const listStaffAttendanceValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  stringQueryField("department", "Department", { max: 80 }),
  query("staffId")
    .optional()
    .isMongoId()
    .withMessage("Staff id must be valid."),
  query("status")
    .optional()
    .isIn(STAFF_ATTENDANCE_STATUSES)
    .withMessage("Staff attendance status is invalid."),
  dateQueryField("date", "Attendance date"),
  ...monthYearQueryValidation,
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const staffAttendanceHistoryValidation = [
  param("staffId").isMongoId().withMessage("Staff id must be valid."),
  ...monthYearQueryValidation,
];
