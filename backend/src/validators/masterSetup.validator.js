import { body, param, query } from "express-validator";

import {
  MASTER_STATUS_VALUES,
  getMasterSetupDefinition,
} from "../constants/masterSetup.js";

const stringField = (field, label, { required = false, max = 200 } = {}) => {
  let validator = body(field).trim();

  if (required) {
    validator = validator.notEmpty().withMessage(`${label} is required.`);
  } else {
    validator = validator.optional({ nullable: true, checkFalsy: true });
  }

  return validator
    .isString()
    .withMessage(`${label} must be a string.`)
    .isLength({ max })
    .withMessage(`${label} must be ${max} characters or fewer.`);
};

const numericField = (field, label, { min = 0, max = 9999 } = {}) =>
  body(field)
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min, max })
    .withMessage(`${label} must be between ${min} and ${max}.`);

const booleanField = (field, label) =>
  body(field)
    .optional({ nullable: true })
    .isBoolean()
    .withMessage(`${label} must be true or false.`);

const dateField = (field, label) =>
  body(field)
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage(`${label} must be a valid date.`);

const buildMetadataValidation = ({ optionalFields = false } = {}) => [
  body("metadata")
    .optional({ nullable: true })
    .custom((value) => {
      if (
        value === undefined ||
        value === null ||
        (typeof value === "object" && !Array.isArray(value))
      ) {
        return true;
      }

      throw new Error("Metadata must be an object.");
    }),
  body().custom((value, { req }) => {
    const definition = getMasterSetupDefinition(req.params.masterKey);

    if (!definition) {
      throw new Error("Master setup type is invalid.");
    }

    const metadata = value.metadata ?? {};
    const metadataFields = definition.metadataFields ?? {};

    Object.entries(metadataFields).forEach(([fieldKey, config]) => {
      const fieldValue = metadata[fieldKey];
      const isEmpty =
        fieldValue === undefined ||
        fieldValue === null ||
        (typeof fieldValue === "string" && fieldValue.trim() === "");

      if (!optionalFields && config.required && isEmpty) {
        throw new Error(`${config.label} is required.`);
      }

      if (isEmpty) {
        return;
      }

      if (config.type === "string") {
        if (typeof fieldValue !== "string") {
          throw new Error(`${config.label} must be a string.`);
        }

        if (fieldValue.trim().length > config.max) {
          throw new Error(
            `${config.label} must be ${config.max} characters or fewer.`,
          );
        }
      }

      if (config.type === "number") {
        const numericValue = Number(fieldValue);

        if (Number.isNaN(numericValue)) {
          throw new Error(`${config.label} must be a number.`);
        }

        if (numericValue < config.min || numericValue > config.max) {
          throw new Error(
            `${config.label} must be between ${config.min} and ${config.max}.`,
          );
        }
      }

      if (config.type === "boolean" && typeof fieldValue !== "boolean") {
        throw new Error(`${config.label} must be true or false.`);
      }

      if (config.type === "date") {
        const dateValue = new Date(fieldValue);

        if (Number.isNaN(dateValue.getTime())) {
          throw new Error(`${config.label} must be a valid date.`);
        }
      }
    });

    return true;
  }),
];

const buildMasterRecordValidation = ({ optionalFields = false } = {}) => [
  stringField("name", "Name", {
    required: !optionalFields,
    max: 120,
  }),
  stringField("code", "Code", { max: 50 }),
  stringField("shortName", "Short name", { max: 50 }),
  stringField("description", "Description", { max: 500 }),
  numericField("sortOrder", "Sort order"),
  body("status")
    .optional()
    .isIn(MASTER_STATUS_VALUES)
    .withMessage("Status must be active or inactive."),
  ...buildMetadataValidation({ optionalFields }),
  dateField("metadata.startDate", "Academic year start date"),
  dateField("metadata.endDate", "Academic year end date"),
  numericField("metadata.gradeLevel", "Grade level", { min: 1, max: 20 }),
  numericField("metadata.weightage", "Weightage", { min: 0, max: 100 }),
  numericField("metadata.rankLevel", "Rank level", { min: 1, max: 50 }),
  booleanField("metadata.isCurrent", "Current academic year"),
  booleanField("metadata.isPaidHoliday", "Paid holiday"),
];

export const masterKeyValidation = [
  param("masterKey")
    .trim()
    .custom((value) => Boolean(getMasterSetupDefinition(value)))
    .withMessage("Master setup type is invalid."),
];

export const masterRecordIdValidation = [
  param("recordId").isMongoId().withMessage("Record id must be valid."),
];

export const listMasterRecordsValidation = [
  ...masterKeyValidation,
  query("search")
    .optional()
    .isString()
    .withMessage("Search filter must be a string."),
  query("status")
    .optional()
    .isIn(["all", ...MASTER_STATUS_VALUES])
    .withMessage("Status filter is invalid."),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const createMasterRecordValidation = [
  ...masterKeyValidation,
  ...buildMasterRecordValidation(),
];

export const updateMasterRecordValidation = [
  ...masterKeyValidation,
  ...masterRecordIdValidation,
  ...buildMasterRecordValidation({ optionalFields: true }),
];

export const updateMasterRecordStatusValidation = [
  ...masterKeyValidation,
  ...masterRecordIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(MASTER_STATUS_VALUES)
    .withMessage("Status must be active or inactive."),
];
