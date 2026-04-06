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

const emailField = (field, label) =>
  body(field)
    .optional({ nullable: true, checkFalsy: true })
    .isEmail()
    .withMessage(`${label} must be valid.`);

const dateField = (field, label, { required = false } = {}) => {
  let validator = body(field);

  if (!required) {
    validator = validator.optional({ nullable: true });
  }

  return validator
    .isISO8601()
    .withMessage(`${label} must be a valid date.`);
};

const buildStudentValidation = ({ optionalFields = false } = {}) => [
  stringField("basicProfile.firstName", "Student first name", {
    required: !optionalFields,
    max: 100,
  }),
  stringField("basicProfile.middleName", "Student middle name", { max: 100 }),
  stringField("basicProfile.lastName", "Student last name", {
    required: !optionalFields,
    max: 100,
  }),
  ...(optionalFields
    ? [
        body("basicProfile.gender")
          .optional()
          .isIn(["male", "female", "other"])
          .withMessage("Gender must be male, female, or other."),
      ]
    : [
        body("basicProfile.gender")
          .isIn(["male", "female", "other"])
          .withMessage("Gender must be male, female, or other."),
      ]),
  dateField("basicProfile.dateOfBirth", "Date of birth", {
    required: !optionalFields,
  }),
  stringField("basicProfile.photoUrl", "Photo URL", { max: 500 }),
  stringField("basicProfile.bloodGroup", "Blood group", { max: 20 }),
  stringField("basicProfile.nationality", "Nationality", { max: 80 }),

  stringField("academicInfo.admissionNumber", "Admission number", {
    required: !optionalFields,
    max: 80,
  }),
  stringField("academicInfo.rollNumber", "Roll number", {
    required: !optionalFields,
    max: 40,
  }),
  dateField("academicInfo.admissionDate", "Admission date", {
    required: !optionalFields,
  }),
  stringField("academicInfo.academicYear", "Academic year", {
    required: !optionalFields,
    max: 40,
  }),
  stringField("academicInfo.className", "Class name", {
    required: !optionalFields,
    max: 40,
  }),
  stringField("academicInfo.section", "Section", {
    required: !optionalFields,
    max: 20,
  }),
  stringField("academicInfo.stream", "Stream", { max: 50 }),
  stringField("academicInfo.house", "House", { max: 50 }),
  stringField("academicInfo.transportRoute", "Transport route", { max: 100 }),
  stringField("academicInfo.previousSchool", "Previous school", { max: 150 }),
  body("academicInfo.isPromotionReady")
    .optional()
    .isBoolean()
    .withMessage("Promotion-ready flag must be boolean."),
  body("academicInfo.promotionHistory")
    .optional()
    .isArray()
    .withMessage("Promotion history must be an array."),
  stringField(
    "academicInfo.promotionHistory.*.academicYear",
    "Promotion academic year",
    { max: 30 },
  ),
  stringField(
    "academicInfo.promotionHistory.*.fromClassName",
    "Promotion source class",
    { max: 50 },
  ),
  stringField(
    "academicInfo.promotionHistory.*.fromSection",
    "Promotion source section",
    { max: 50 },
  ),
  stringField(
    "academicInfo.promotionHistory.*.toClassName",
    "Promotion destination class",
    { max: 50 },
  ),
  stringField(
    "academicInfo.promotionHistory.*.toSection",
    "Promotion destination section",
    { max: 50 },
  ),
  body("academicInfo.promotionHistory.*.status")
    .optional()
    .isIn(["planned", "promoted", "retained"])
    .withMessage("Promotion status is invalid."),
  dateField(
    "academicInfo.promotionHistory.*.promotedOn",
    "Promotion date",
  ),
  stringField("academicInfo.promotionHistory.*.notes", "Promotion notes", {
    max: 500,
  }),

  stringField("guardianInfo.primaryGuardian.relation", "Primary guardian relation", {
    required: !optionalFields,
    max: 50,
  }),
  stringField("guardianInfo.primaryGuardian.firstName", "Primary guardian first name", {
    required: !optionalFields,
    max: 100,
  }),
  stringField("guardianInfo.primaryGuardian.lastName", "Primary guardian last name", {
    max: 100,
  }),
  stringField("guardianInfo.primaryGuardian.phoneNumber", "Primary guardian phone number", {
    required: !optionalFields,
    max: 30,
  }),
  stringField(
    "guardianInfo.primaryGuardian.alternativePhoneNumber",
    "Primary guardian alternative phone number",
    { max: 30 },
  ),
  emailField("guardianInfo.primaryGuardian.email", "Primary guardian email"),
  stringField("guardianInfo.primaryGuardian.occupation", "Primary guardian occupation", {
    max: 100,
  }),
  stringField("guardianInfo.primaryGuardian.address", "Primary guardian address", {
    max: 300,
  }),

  stringField("guardianInfo.secondaryGuardian.relation", "Secondary guardian relation", {
    max: 50,
  }),
  stringField(
    "guardianInfo.secondaryGuardian.firstName",
    "Secondary guardian first name",
    { max: 100 },
  ),
  stringField(
    "guardianInfo.secondaryGuardian.lastName",
    "Secondary guardian last name",
    { max: 100 },
  ),
  stringField(
    "guardianInfo.secondaryGuardian.phoneNumber",
    "Secondary guardian phone number",
    { max: 30 },
  ),
  stringField(
    "guardianInfo.secondaryGuardian.alternativePhoneNumber",
    "Secondary guardian alternative phone number",
    { max: 30 },
  ),
  emailField("guardianInfo.secondaryGuardian.email", "Secondary guardian email"),
  stringField(
    "guardianInfo.secondaryGuardian.occupation",
    "Secondary guardian occupation",
    { max: 100 },
  ),
  stringField("guardianInfo.secondaryGuardian.address", "Secondary guardian address", {
    max: 300,
  }),

  emailField("contactInfo.email", "Student contact email"),
  stringField("contactInfo.phoneNumber", "Student contact phone number", {
    max: 30,
  }),
  stringField(
    "contactInfo.alternativePhoneNumber",
    "Student alternative phone number",
    { max: 30 },
  ),
  stringField("contactInfo.currentAddress", "Current address", { max: 400 }),
  stringField("contactInfo.permanentAddress", "Permanent address", { max: 400 }),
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
  stringField("emergencyInfo.notes", "Emergency notes", { max: 500 }),

  body("medicalInfo.allergies")
    .optional()
    .isArray()
    .withMessage("Allergies must be an array."),
  body("medicalInfo.chronicConditions")
    .optional()
    .isArray()
    .withMessage("Chronic conditions must be an array."),
  body("medicalInfo.medications")
    .optional()
    .isArray()
    .withMessage("Medications must be an array."),
  stringField("medicalInfo.physicianName", "Physician name", { max: 100 }),
  stringField("medicalInfo.physicianContact", "Physician contact", { max: 30 }),
  stringField("medicalInfo.notes", "Medical notes", { max: 500 }),

  body("documents").optional().isArray().withMessage("Documents must be an array."),
  stringField("documents.*.title", "Document title", { max: 100 }),
  stringField("documents.*.category", "Document category", { max: 50 }),
  stringField("documents.*.documentNumber", "Document number", { max: 100 }),
  stringField("documents.*.fileName", "Document file name", { max: 200 }),
  stringField("documents.*.mimeType", "Document MIME type", { max: 100 }),
  body("documents.*.fileSizeKb")
    .optional()
    .isNumeric()
    .withMessage("Document size must be numeric."),
  stringField("documents.*.url", "Document URL", { max: 500 }),
  dateField("documents.*.uploadedAt", "Document uploaded date"),

  emailField("portalAccess.email", "Portal access email"),
  body("portalAccess.enabled")
    .optional()
    .isBoolean()
    .withMessage("Portal access flag must be boolean."),

  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive."),
  body("studentStatus")
    .optional()
    .isIn([
      "enrolled",
      "inactive",
      "promoted",
      "graduated",
      "transferred",
      "alumni",
      "suspended",
    ])
    .withMessage("Student status is invalid."),
  stringField("notes", "Notes", { max: 1000 }),
];

export const listStudentsValidation = [
  query("search")
    .optional()
    .isString()
    .withMessage("Search filter must be a string."),
  query("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status filter is invalid."),
  query("studentStatus")
    .optional()
    .isIn([
      "enrolled",
      "inactive",
      "promoted",
      "graduated",
      "transferred",
      "alumni",
      "suspended",
    ])
    .withMessage("Student status filter is invalid."),
  query("className")
    .optional()
    .isString()
    .withMessage("Class filter must be a string."),
  query("section")
    .optional()
    .isString()
    .withMessage("Section filter must be a string."),
  query("academicYear")
    .optional()
    .isString()
    .withMessage("Academic year filter must be a string."),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const studentIdValidation = [
  param("studentId").isMongoId().withMessage("Student id must be valid."),
];

export const createStudentValidation = buildStudentValidation();

export const updateStudentValidation = buildStudentValidation({
  optionalFields: true,
});

export const updateStudentStatusValidation = [
  param("studentId").isMongoId().withMessage("Student id must be valid."),
  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive."),
  body("studentStatus")
    .optional()
    .isIn([
      "enrolled",
      "inactive",
      "promoted",
      "graduated",
      "transferred",
      "alumni",
      "suspended",
    ])
    .withMessage("Student status is invalid."),
];
