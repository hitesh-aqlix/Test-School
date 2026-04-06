import { query, validationResult } from "express-validator";

export const studentReportQueryValidation = [
  query("class")
    .optional()
    .trim()
    .isString()
    .withMessage("Class must be a string"),
  query("section")
    .optional()
    .trim()
    .isString()
    .withMessage("Section must be a string"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];

export const staffReportQueryValidation = [
  query("department")
    .optional()
    .trim()
    .isString()
    .withMessage("Department must be a string"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];

export const attendanceReportQueryValidation = [
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid ISO 8601 date"),
  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid ISO 8601 date"),
  query("class")
    .optional()
    .trim()
    .isString()
    .withMessage("Class must be a string"),
  query("attendanceType")
    .optional()
    .isIn(["student", "staff"])
    .withMessage("Attendance type must be student or staff"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];

export const feeReportQueryValidation = [
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid ISO 8601 date"),
  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid ISO 8601 date"),
  query("class")
    .optional()
    .trim()
    .isString()
    .withMessage("Class must be a string"),
  query("paymentStatus")
    .optional()
    .isIn(["pending", "partial", "paid"])
    .withMessage("Payment status must be pending, partial, or paid"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];

export const examReportQueryValidation = [
  query("examId")
    .optional()
    .trim()
    .isString()
    .withMessage("Exam ID must be a string"),
  query("class")
    .optional()
    .trim()
    .isString()
    .withMessage("Class must be a string"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];

export const transportReportQueryValidation = [
  query("route")
    .optional()
    .trim()
    .isString()
    .withMessage("Route must be a string"),
  query("class")
    .optional()
    .trim()
    .isString()
    .withMessage("Class must be a string"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];
