import { body, param, query } from "express-validator";

import {
  FEE_ASSIGNMENT_PAYMENT_STATUS_VALUES,
  FEE_BILLING_CYCLE_VALUES,
  FEE_DISCOUNT_TYPE_VALUES,
  FEE_PAYMENT_STATUS_VALUES,
  FEE_STATUS_VALUES,
} from "../constants/fees.js";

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

const feeItemValidation = [
  stringBodyField("feeItems.*.feeTypeName", "Fee type name", {
    required: true,
    max: 120,
  }),
  stringBodyField("feeItems.*.feeTypeCode", "Fee type code", { max: 80 }),
  body("feeItems.*.amount")
    .notEmpty()
    .withMessage("Fee item amount is required.")
    .isFloat({ min: 0.01 })
    .withMessage("Fee item amount must be greater than zero."),
  body("feeItems.*.discountType")
    .optional()
    .isIn(FEE_DISCOUNT_TYPE_VALUES)
    .withMessage("Fee item discount type is invalid."),
  body("feeItems.*.discountValue")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Fee item discount value must be zero or greater."),
  body("feeItems.*.concessionAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Fee item concession amount must be zero or greater."),
  body("feeItems.*.isOptional")
    .optional()
    .isBoolean()
    .withMessage("Fee item optional flag must be boolean."),
  body("feeItems.*.isRecurring")
    .optional()
    .isBoolean()
    .withMessage("Fee item recurring flag must be boolean."),
  stringBodyField("feeItems.*.notes", "Fee item notes", { max: 300 }),
];

const paginationValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const feeStructureListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(FEE_STATUS_VALUES)
    .withMessage("Fee structure status is invalid."),
  stringQueryField("academicYear", "Academic year", { max: 80 }),
  stringQueryField("className", "Class name", { max: 80 }),
  stringQueryField("section", "Section", { max: 40 }),
  ...paginationValidation,
];

export const feeStructureBodyValidation = [
  stringBodyField("title", "Title", { required: true, max: 120 }),
  stringBodyField("code", "Code", { max: 80 }),
  stringBodyField("academicYear", "Academic year", { required: true, max: 80 }),
  stringBodyField("className", "Class name", { required: true, max: 80 }),
  stringBodyField("section", "Section", { max: 40 }),
  body("billingCycle")
    .optional()
    .isIn(FEE_BILLING_CYCLE_VALUES)
    .withMessage("Billing cycle is invalid."),
  body("dueDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Due date must be a valid date."),
  stringBodyField("description", "Description", { max: 500 }),
  body("feeItems")
    .isArray({ min: 1 })
    .withMessage("At least one fee item is required."),
  ...feeItemValidation,
  body("status")
    .optional()
    .isIn(FEE_STATUS_VALUES)
    .withMessage("Fee structure status is invalid."),
];

export const feeStructureIdValidation = [
  param("structureId")
    .isMongoId()
    .withMessage("Fee structure id must be valid."),
];

export const feeStructureStatusValidation = [
  ...feeStructureIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(FEE_STATUS_VALUES)
    .withMessage("Fee structure status is invalid."),
];

export const feeAssignmentListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(FEE_STATUS_VALUES)
    .withMessage("Assignment status is invalid."),
  query("paymentStatus")
    .optional()
    .isIn(FEE_ASSIGNMENT_PAYMENT_STATUS_VALUES)
    .withMessage("Payment status is invalid."),
  stringQueryField("academicYear", "Academic year", { max: 80 }),
  stringQueryField("className", "Class name", { max: 80 }),
  stringQueryField("section", "Section", { max: 40 }),
  query("studentId")
    .optional()
    .isMongoId()
    .withMessage("Student id must be valid."),
  ...paginationValidation,
];

export const feeAssignmentBodyValidation = [
  body("studentId")
    .notEmpty()
    .withMessage("Student id is required.")
    .isMongoId()
    .withMessage("Student id must be valid."),
  body("feeStructureId")
    .optional({ nullable: true })
    .custom((value) => !value || /^[0-9a-fA-F]{24}$/.test(value))
    .withMessage("Fee structure id must be valid."),
  stringBodyField("assignmentLabel", "Assignment label", {
    required: true,
    max: 120,
  }),
  stringBodyField("academicYear", "Academic year", { required: true, max: 80 }),
  body("billingCycle")
    .optional()
    .isIn(FEE_BILLING_CYCLE_VALUES)
    .withMessage("Billing cycle is invalid."),
  body("assignedOn")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Assigned date must be valid."),
  body("dueDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Due date must be valid."),
  body("feeItems")
    .isArray({ min: 1 })
    .withMessage("At least one fee item is required."),
  ...feeItemValidation,
  stringBodyField("remarks", "Remarks", { max: 500 }),
  body("status")
    .optional()
    .isIn(FEE_STATUS_VALUES)
    .withMessage("Assignment status is invalid."),
];

export const feeAssignmentIdValidation = [
  param("assignmentId")
    .isMongoId()
    .withMessage("Fee assignment id must be valid."),
];

export const feeAssignmentStatusValidation = [
  ...feeAssignmentIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(FEE_STATUS_VALUES)
    .withMessage("Assignment status is invalid."),
];

export const feePaymentListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("assignmentId")
    .optional()
    .isMongoId()
    .withMessage("Assignment id must be valid."),
  query("studentId")
    .optional()
    .isMongoId()
    .withMessage("Student id must be valid."),
  stringQueryField("paymentMode", "Payment mode", { max: 80 }),
  query("status")
    .optional()
    .isIn(FEE_PAYMENT_STATUS_VALUES)
    .withMessage("Payment status is invalid."),
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be valid."),
  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be valid."),
  ...paginationValidation,
];

export const feePaymentBodyValidation = [
  body("assignmentId")
    .notEmpty()
    .withMessage("Assignment id is required.")
    .isMongoId()
    .withMessage("Assignment id must be valid."),
  body("paymentDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Payment date must be valid."),
  body("amount")
    .notEmpty()
    .withMessage("Payment amount is required.")
    .isFloat({ min: 0.01 })
    .withMessage("Payment amount must be greater than zero."),
  body("lateFeeAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Late fee amount must be zero or greater."),
  body("discountAppliedAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Discount amount must be zero or greater."),
  stringBodyField("paymentMode", "Payment mode", { required: true, max: 80 }),
  stringBodyField("referenceNumber", "Reference number", { max: 120 }),
  stringBodyField("remarks", "Remarks", { max: 300 }),
];

export const feeLedgerStudentValidation = [
  param("studentId").isMongoId().withMessage("Student id must be valid."),
];
