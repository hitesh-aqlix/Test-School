import { body, param, query } from "express-validator";

import {
  ACADEMIC_EVENT_SCOPE_VALUES,
  ACADEMIC_EVENT_STATUS_VALUES,
  ACADEMIC_HOLIDAY_SCOPE_VALUES,
  ACADEMIC_STATUS_VALUES,
  getAcademicsEntityDefinition,
} from "../constants/academics.js";

const isEmptyValue = (value) =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && value.trim() === "") ||
  (Array.isArray(value) && value.length === 0);

const validateAcademicPayload =
  ({ optionalFields = false } = {}) =>
  body().custom((value, { req }) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("Request payload must be a valid object.");
    }

    const definition = getAcademicsEntityDefinition(req.params.entityKey);

    if (!definition) {
      throw new Error("Academic setup type is invalid.");
    }

    Object.entries(definition.fields).forEach(([fieldKey, config]) => {
      const fieldValue = value[fieldKey];

      if (!optionalFields && config.required && isEmptyValue(fieldValue)) {
        throw new Error(`${config.label} is required.`);
      }

      if (isEmptyValue(fieldValue)) {
        return;
      }

      if (config.type === "string") {
        if (typeof fieldValue !== "string") {
          throw new Error(`${config.label} must be a string.`);
        }

        if (config.max && fieldValue.trim().length > config.max) {
          throw new Error(
            `${config.label} must be ${config.max} characters or fewer.`,
          );
        }

        if (config.options && !config.options.includes(fieldValue)) {
          throw new Error(`${config.label} is invalid.`);
        }
      }

      if (config.type === "number") {
        const numericValue = Number(fieldValue);

        if (Number.isNaN(numericValue)) {
          throw new Error(`${config.label} must be a number.`);
        }

        if (
          (config.min !== undefined && numericValue < config.min) ||
          (config.max !== undefined && numericValue > config.max)
        ) {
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

      if (config.type === "stringArray") {
        if (!Array.isArray(fieldValue)) {
          throw new Error(`${config.label} must be an array.`);
        }

        fieldValue.forEach((entry) => {
          if (typeof entry !== "string") {
            throw new Error(`${config.label} entries must be strings.`);
          }

          if (config.itemMax && entry.trim().length > config.itemMax) {
            throw new Error(
              `${config.label} entries must be ${config.itemMax} characters or fewer.`,
            );
          }
        });
      }
    });

    if (
      value.status !== undefined &&
      !ACADEMIC_STATUS_VALUES.includes(value.status)
    ) {
      throw new Error("Status must be active or inactive.");
    }

    if (
      value.audienceScope !== undefined &&
      !ACADEMIC_EVENT_SCOPE_VALUES.includes(value.audienceScope)
    ) {
      throw new Error("Academic event audience scope is invalid.");
    }

    if (
      value.eventStatus !== undefined &&
      !ACADEMIC_EVENT_STATUS_VALUES.includes(value.eventStatus)
    ) {
      throw new Error("Academic event status is invalid.");
    }

    if (
      value.scope !== undefined &&
      !ACADEMIC_HOLIDAY_SCOPE_VALUES.includes(value.scope)
    ) {
      throw new Error("Academic holiday scope is invalid.");
    }

    return true;
  });

export const academicEntityKeyValidation = [
  param("entityKey")
    .trim()
    .custom((value) => Boolean(getAcademicsEntityDefinition(value)))
    .withMessage("Academic setup type is invalid."),
];

export const academicRecordIdValidation = [
  param("recordId").isMongoId().withMessage("Record id must be valid."),
];

export const listAcademicRecordsValidation = [
  ...academicEntityKeyValidation,
  query("search")
    .optional()
    .isString()
    .withMessage("Search filter must be a string."),
  query("status")
    .optional()
    .isIn(["all", ...ACADEMIC_STATUS_VALUES])
    .withMessage("Status filter is invalid."),
  query("academicYear")
    .optional()
    .isString()
    .withMessage("Academic year filter must be a string."),
  query("className")
    .optional()
    .isString()
    .withMessage("Class filter must be a string."),
  query("section")
    .optional()
    .isString()
    .withMessage("Section filter must be a string."),
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date filter must be a valid date."),
  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date filter must be a valid date."),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const academicCalendarQueryValidation = [
  query("academicYear")
    .optional()
    .isString()
    .withMessage("Academic year filter must be a string."),
  query("className")
    .optional()
    .isString()
    .withMessage("Class filter must be a string."),
  query("section")
    .optional()
    .isString()
    .withMessage("Section filter must be a string."),
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid date."),
  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid date."),
];

export const createAcademicRecordValidation = [
  ...academicEntityKeyValidation,
  validateAcademicPayload(),
];

export const updateAcademicRecordValidation = [
  ...academicEntityKeyValidation,
  ...academicRecordIdValidation,
  validateAcademicPayload({ optionalFields: true }),
];

export const updateAcademicRecordStatusValidation = [
  ...academicEntityKeyValidation,
  ...academicRecordIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(ACADEMIC_STATUS_VALUES)
    .withMessage("Status must be active or inactive."),
];

