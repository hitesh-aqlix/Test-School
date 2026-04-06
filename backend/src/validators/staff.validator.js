import { body, param, query } from "express-validator";

const stringField = (field, label, { required = false, max = 200 } = {}) => {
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

const emailField = (field, label, { required = false } = {}) => {
  let validator = body(field);

  if (required) {
    validator = validator.notEmpty().withMessage(`${label} is required.`);
  } else {
    validator = validator.optional({ nullable: true, checkFalsy: true });
  }

  return validator.isEmail().withMessage(`${label} must be valid.`);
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

const buildStaffValidation = ({ optionalFields = false } = {}) => [
  stringField("basicProfile.firstName", "Staff first name", {
    required: !optionalFields,
    max: 100,
  }),
  stringField("basicProfile.middleName", "Staff middle name", { max: 100 }),
  stringField("basicProfile.lastName", "Staff last name", {
    required: !optionalFields,
    max: 100,
  }),
  stringField("basicProfile.photoUrl", "Photo URL", { max: 500 }),

  stringField("employmentInfo.employeeCode", "Employee code", {
    required: !optionalFields,
    max: 50,
  }),
  stringField("employmentInfo.department", "Department", {
    required: !optionalFields,
    max: 100,
  }),
  stringField("employmentInfo.designation", "Designation", {
    required: !optionalFields,
    max: 100,
  }),
  dateField("employmentInfo.joiningDate", "Joining date", {
    required: !optionalFields,
  }),
  stringField("employmentInfo.employmentType", "Employment type", {
    max: 50,
  }),

  emailField("contactInfo.email", "Staff email", {
    required: !optionalFields,
  }),
  stringField("contactInfo.phoneNumber", "Staff phone number", {
    required: !optionalFields,
    max: 30,
  }),
  stringField("contactInfo.alternativePhoneNumber", "Alternative phone number", {
    max: 30,
  }),
  stringField("contactInfo.address", "Address", { max: 300 }),
  stringField("contactInfo.city", "City", { max: 100 }),
  stringField("contactInfo.state", "State", { max: 100 }),
  stringField("contactInfo.postalCode", "Postal code", { max: 20 }),
  stringField("contactInfo.country", "Country", { max: 100 }),

  stringField("emergencyInfo.contactName", "Emergency contact name", {
    required: !optionalFields,
    max: 100,
  }),
  stringField("emergencyInfo.relation", "Emergency contact relation", {
    required: !optionalFields,
    max: 50,
  }),
  stringField("emergencyInfo.phoneNumber", "Emergency contact phone number", {
    required: !optionalFields,
    max: 30,
  }),
  stringField(
    "emergencyInfo.alternativePhoneNumber",
    "Emergency alternative phone number",
    { max: 30 },
  ),

  body("qualifications")
    .optional()
    .isArray()
    .withMessage("Qualifications must be an array."),
  stringField("qualifications.*.qualification", "Qualification", { max: 120 }),
  stringField("qualifications.*.specialization", "Specialization", { max: 120 }),
  stringField("qualifications.*.institution", "Institution", { max: 150 }),
  stringField("qualifications.*.yearOfPassing", "Year of passing", { max: 10 }),
  stringField("qualifications.*.score", "Qualification score", { max: 50 }),

  stringField("bankInfo.bankName", "Bank name", { max: 120 }),
  stringField("bankInfo.accountHolderName", "Account holder name", { max: 120 }),
  stringField("bankInfo.accountNumberMasked", "Account number metadata", {
    max: 50,
  }),
  stringField("bankInfo.ifscCode", "IFSC code", { max: 30 }),
  stringField("bankInfo.branchName", "Branch name", { max: 120 }),
  stringField("bankInfo.upiId", "UPI ID", { max: 120 }),

  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive."),
  stringField("notes", "Notes", { max: 1000 }),
];

export const listStaffValidation = [
  query("search")
    .optional()
    .isString()
    .withMessage("Search filter must be a string."),
  query("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status filter is invalid."),
  query("department")
    .optional()
    .isString()
    .withMessage("Department filter must be a string."),
  query("designation")
    .optional()
    .isString()
    .withMessage("Designation filter must be a string."),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const staffIdValidation = [
  param("staffId").isMongoId().withMessage("Staff id must be valid."),
];

export const createStaffValidation = buildStaffValidation();

export const updateStaffValidation = buildStaffValidation({
  optionalFields: true,
});

export const updateStaffStatusValidation = [
  param("staffId").isMongoId().withMessage("Staff id must be valid."),
  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive."),
];
