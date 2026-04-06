import { body, param } from "express-validator";

const stringField = (field, label, { required = false, max = 200 } = {}) => {
  let validator = body(field);

  if (required) {
    validator = validator.notEmpty().withMessage(`${label} is required.`);
  } else {
    validator = validator.optional({ nullable: true, checkFalsy: true });
  }

  return validator
    .isString()
    .withMessage(`${label} must be a string.`)
    .trim()
    .isLength({ max })
    .withMessage(`${label} must be ${max} characters or fewer.`);
};

const emailField = (field, label, { required = false } = {}) => {
  let validator = body(field);

  if (required) {
    validator = validator.notEmpty().withMessage(`${label} is required.`);
  } else {
    validator = validator.optional({ nullable: true, checkFalsy: true });
  }

  return validator
    .isEmail()
    .withMessage(`${label} must be valid.`)
    .normalizeEmail();
};

const dateField = (field, label, { required = false } = {}) => {
  let validator = body(field);

  if (!required) {
    validator = validator.optional({ nullable: true });
  }

  return validator
    .isISO8601()
    .withMessage(`${label} must be a valid date.`);
};

const urlField = (field, label) =>
  body(field)
    .optional({ nullable: true, checkFalsy: true })
    .isURL({ require_protocol: true })
    .withMessage(`${label} must be a valid URL with http or https.`);

const buildSchoolProfileValidation = ({ optionalFields = false } = {}) => [
  stringField("schoolName", "School name", {
    required: !optionalFields,
    max: 200,
  }),
  stringField("logo", "School logo", { max: 800000 }),
  emailField("email", "School email", {
    required: !optionalFields,
  }),
  stringField("phone", "School phone", {
    required: !optionalFields,
    max: 30,
  }),
  stringField("alternatePhone", "Alternate phone", { max: 30 }),
  stringField("address", "Address", {
    required: !optionalFields,
    max: 300,
  }),
  stringField("city", "City", {
    required: !optionalFields,
    max: 100,
  }),
  stringField("state", "State", {
    required: !optionalFields,
    max: 100,
  }),
  stringField("country", "Country", {
    required: !optionalFields,
    max: 100,
  }),
  stringField("pincode", "Pincode", {
    required: !optionalFields,
    max: 20,
  }),
  stringField("affiliationNumber", "Affiliation number", { max: 100 }),
  stringField("registrationNumber", "Registration number", { max: 100 }),
  stringField("managementContactName", "Management contact name", {
    required: !optionalFields,
    max: 120,
  }),
  stringField("managementContactPhone", "Management contact phone", {
    required: !optionalFields,
    max: 30,
  }),
  dateField("academicYearStart", "Academic year start", {
    required: !optionalFields,
  }),
  dateField("academicYearEnd", "Academic year end", {
    required: !optionalFields,
  }),
  stringField("schoolCode", "School code", {
    required: !optionalFields,
    max: 50,
  }),
  urlField("website", "Website"),
  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive."),
];

export const schoolProfileIdValidation = [
  param("schoolProfileId")
    .isMongoId()
    .withMessage("School profile id must be valid."),
];

export const createSchoolProfileValidation = buildSchoolProfileValidation();

export const updateSchoolProfileValidation = buildSchoolProfileValidation({
  optionalFields: true,
});

export const updateSchoolProfileStatusValidation = [
  param("schoolProfileId")
    .isMongoId()
    .withMessage("School profile id must be valid."),
  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive."),
];
