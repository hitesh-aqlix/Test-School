import { body, param, query } from "express-validator";

import {
  CASHBOOK_STATUS_VALUES,
  EXPENSE_CATEGORY_STATUS_VALUES,
  EXPENSE_PAYMENT_STATUS_VALUES,
  EXPENSE_STATUS_VALUES,
  PARTY_STATUS_VALUES,
  PARTY_TYPE_VALUES,
} from "../constants/expenses.js";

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

export const expenseCategoryListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(EXPENSE_CATEGORY_STATUS_VALUES)
    .withMessage("Expense category status is invalid."),
  ...paginationValidation,
];

export const expenseCategoryBodyValidation = [
  stringBodyField("categoryName", "Category name", { required: true, max: 120 }),
  stringBodyField("categoryCode", "Category code", { max: 60 }),
  stringBodyField("description", "Description", { max: 500 }),
  body("status")
    .optional()
    .isIn(EXPENSE_CATEGORY_STATUS_VALUES)
    .withMessage("Expense category status is invalid."),
];

export const expenseCategoryIdValidation = [
  param("categoryId")
    .isMongoId()
    .withMessage("Expense category id must be valid."),
];

export const expenseCategoryStatusValidation = [
  ...expenseCategoryIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(EXPENSE_CATEGORY_STATUS_VALUES)
    .withMessage("Expense category status is invalid."),
];

export const expensePartyListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(PARTY_STATUS_VALUES)
    .withMessage("Expense party status is invalid."),
  query("partyType")
    .optional()
    .isIn(PARTY_TYPE_VALUES)
    .withMessage("Expense party type is invalid."),
  ...paginationValidation,
];

export const expensePartyBodyValidation = [
  stringBodyField("partyName", "Party name", { required: true, max: 120 }),
  stringBodyField("partyCode", "Party code", { max: 60 }),
  body("partyType")
    .optional()
    .isIn(PARTY_TYPE_VALUES)
    .withMessage("Expense party type is invalid."),
  stringBodyField("contactPerson", "Contact person", { max: 120 }),
  stringBodyField("phoneNumber", "Phone number", { max: 40 }),
  stringBodyField("alternatePhoneNumber", "Alternate phone number", { max: 40 }),
  body("email")
    .optional({ nullable: true })
    .isEmail()
    .withMessage("Email must be valid."),
  stringBodyField("taxIdentifier", "Tax identifier", { max: 60 }),
  stringBodyField("address", "Address", { max: 300 }),
  stringBodyField("city", "City", { max: 80 }),
  stringBodyField("state", "State", { max: 80 }),
  stringBodyField("country", "Country", { max: 80 }),
  stringBodyField("pincode", "Pincode", { max: 20 }),
  stringBodyField("bankMetadata.bankName", "Bank name", { max: 120 }),
  stringBodyField("bankMetadata.accountHolderName", "Account holder name", { max: 120 }),
  stringBodyField("bankMetadata.accountNumberMasked", "Account number", { max: 60 }),
  stringBodyField("bankMetadata.ifscCode", "IFSC code", { max: 40 }),
  stringBodyField("bankMetadata.upiId", "UPI id", { max: 80 }),
  stringBodyField("notes", "Notes", { max: 500 }),
  body("status")
    .optional()
    .isIn(PARTY_STATUS_VALUES)
    .withMessage("Expense party status is invalid."),
];

export const expensePartyIdValidation = [
  param("partyId")
    .isMongoId()
    .withMessage("Expense party id must be valid."),
];

export const expensePartyStatusValidation = [
  ...expensePartyIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(PARTY_STATUS_VALUES)
    .withMessage("Expense party status is invalid."),
];

export const expenseEntryListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(EXPENSE_STATUS_VALUES)
    .withMessage("Expense status is invalid."),
  query("paymentStatus")
    .optional()
    .isIn(EXPENSE_PAYMENT_STATUS_VALUES)
    .withMessage("Expense payment status is invalid."),
  query("categoryId")
    .optional()
    .isMongoId()
    .withMessage("Category id must be valid."),
  query("partyId")
    .optional()
    .isMongoId()
    .withMessage("Party id must be valid."),
  stringQueryField("paymentModeName", "Payment mode", { max: 80 }),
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

export const expenseEntryBodyValidation = [
  body("categoryId")
    .notEmpty()
    .withMessage("Expense category is required.")
    .isMongoId()
    .withMessage("Expense category must be valid."),
  body("partyId")
    .notEmpty()
    .withMessage("Expense party is required.")
    .isMongoId()
    .withMessage("Expense party must be valid."),
  stringBodyField("expenseTitle", "Expense title", { required: true, max: 160 }),
  body("voucherDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Voucher date must be valid."),
  body("expenseDate")
    .notEmpty()
    .withMessage("Expense date is required.")
    .isISO8601()
    .withMessage("Expense date must be valid."),
  body("amount")
    .notEmpty()
    .withMessage("Amount is required.")
    .isFloat({ min: 0.01 })
    .withMessage("Amount must be greater than zero."),
  body("taxAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Tax amount must be zero or greater."),
  body("deductionAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Deduction amount must be zero or greater."),
  stringBodyField("paymentModeName", "Payment mode", { required: true, max: 80 }),
  stringBodyField("paymentModeCode", "Payment mode code", { max: 60 }),
  stringBodyField("paymentReferenceNumber", "Payment reference number", { max: 120 }),
  stringBodyField("description", "Description", { max: 500 }),
  body("status")
    .optional()
    .isIn(EXPENSE_STATUS_VALUES)
    .withMessage("Expense status is invalid."),
];

export const expenseEntryIdValidation = [
  param("expenseId")
    .isMongoId()
    .withMessage("Expense entry id must be valid."),
];

export const expenseEntryStatusValidation = [
  ...expenseEntryIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(EXPENSE_STATUS_VALUES)
    .withMessage("Expense status is invalid."),
];

export const cashbookListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(CASHBOOK_STATUS_VALUES)
    .withMessage("Cashbook status is invalid."),
  query("categoryId")
    .optional()
    .isMongoId()
    .withMessage("Category id must be valid."),
  query("partyId")
    .optional()
    .isMongoId()
    .withMessage("Party id must be valid."),
  stringQueryField("paymentModeName", "Payment mode", { max: 80 }),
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
