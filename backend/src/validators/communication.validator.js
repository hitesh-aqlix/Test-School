import { body, param, query } from "express-validator";

import {
  COMMUNICATION_AUDIENCE_SCOPE_VALUES,
  COMMUNICATION_CATEGORY_VALUES,
  COMMUNICATION_PRIORITY_VALUES,
  COMMUNICATION_STATUS_VALUES,
} from "../constants/communication.js";
import { ROLE_VALUES } from "../constants/roles.js";

const stringQueryField = (field, label, { max = 120 } = {}) =>
  query(field)
    .optional()
    .isString()
    .withMessage(`${label} must be a string.`)
    .isLength({ max })
    .withMessage(`${label} must be ${max} characters or fewer.`);

const stringBodyField = (field, label, { required = false, max = 4000 } = {}) => {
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

const mongoIdParam = (field, label) =>
  param(field).isMongoId().withMessage(`${label} must be valid.`);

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

const optionalMongoArrayBody = (field, label) => [
  body(field)
    .optional()
    .isArray()
    .withMessage(`${label} must be an array.`),
  body(`${field}.*`)
    .optional()
    .isMongoId()
    .withMessage(`${label} values must be valid ids.`),
];

export const announcementListValidation = [
  stringQueryField("search", "Search"),
  query("status")
    .optional()
    .isIn(COMMUNICATION_STATUS_VALUES)
    .withMessage("Announcement status is invalid."),
  query("category")
    .optional()
    .isIn(COMMUNICATION_CATEGORY_VALUES)
    .withMessage("Announcement category is invalid."),
  query("priority")
    .optional()
    .isIn(COMMUNICATION_PRIORITY_VALUES)
    .withMessage("Announcement priority is invalid."),
  query("scope")
    .optional()
    .isIn(COMMUNICATION_AUDIENCE_SCOPE_VALUES)
    .withMessage("Audience scope is invalid."),
  ...paginationValidation,
];

export const announcementBodyValidation = [
  stringBodyField("title", "Title", { required: true, max: 180 }),
  stringBodyField("summary", "Summary", { max: 320 }),
  stringBodyField("content", "Content", { required: true, max: 8000 }),
  body("category")
    .optional()
    .isIn(COMMUNICATION_CATEGORY_VALUES)
    .withMessage("Announcement category is invalid."),
  body("priority")
    .optional()
    .isIn(COMMUNICATION_PRIORITY_VALUES)
    .withMessage("Announcement priority is invalid."),
  body("status")
    .optional()
    .isIn(COMMUNICATION_STATUS_VALUES)
    .withMessage("Announcement status is invalid."),
  body("audience.scope")
    .optional()
    .isIn(COMMUNICATION_AUDIENCE_SCOPE_VALUES)
    .withMessage("Audience scope is invalid."),
  body("audience.roles")
    .optional()
    .isArray()
    .withMessage("Audience roles must be an array."),
  body("audience.roles.*")
    .optional()
    .isIn(ROLE_VALUES)
    .withMessage("Audience role is invalid."),
  ...optionalMongoArrayBody("audience.studentIds", "Audience student ids"),
  ...optionalMongoArrayBody("audience.staffIds", "Audience staff ids"),
  body("channels.inApp")
    .optional()
    .isBoolean()
    .withMessage("In-app channel must be boolean."),
  body("channels.email")
    .optional()
    .isBoolean()
    .withMessage("Email channel must be boolean."),
  body("channels.sms")
    .optional()
    .isBoolean()
    .withMessage("SMS channel must be boolean."),
  body("channels.whatsapp")
    .optional()
    .isBoolean()
    .withMessage("WhatsApp channel must be boolean."),
  body("showOnDashboard")
    .optional()
    .isBoolean()
    .withMessage("Show on dashboard must be boolean."),
  body("publishAt")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Publish date must be valid."),
  body("expiresAt")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Expiry date must be valid."),
];

export const announcementIdValidation = [
  mongoIdParam("announcementId", "Announcement id"),
];

export const announcementStatusValidation = [
  ...announcementIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(COMMUNICATION_STATUS_VALUES)
    .withMessage("Announcement status is invalid."),
];

export const notificationListValidation = [
  stringQueryField("search", "Search"),
  query("category")
    .optional()
    .isIn(COMMUNICATION_CATEGORY_VALUES)
    .withMessage("Notification category is invalid."),
  query("isRead")
    .optional()
    .isBoolean()
    .withMessage("Read filter must be boolean."),
  ...paginationValidation,
];

export const notificationIdValidation = [
  mongoIdParam("notificationId", "Notification id"),
];

export const communicationTargetOptionValidation = [
  stringQueryField("search", "Search"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];
