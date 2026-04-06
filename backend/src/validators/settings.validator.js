import { body, query } from "express-validator";

// App settings update validation
export const appSettingsUpdateValidation = [
  body("currentAcademicYearId")
    .optional()
    .isMongoId()
    .withMessage("Invalid academic year ID"),
  body("timezone")
    .optional()
    .isString()
    .isLength({ min: 1, max: 50 })
    .withMessage("Timezone must be a valid string"),
  body("dateFormat")
    .optional()
    .isIn(["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"])
    .withMessage("Invalid date format"),
  body("currency")
    .optional()
    .isString()
    .isLength({ min: 1, max: 10 })
    .withMessage("Currency must be a valid string"),
  body("language")
    .optional()
    .isString()
    .isLength({ min: 2, max: 10 })
    .withMessage("Language must be a valid string"),
  body("theme")
    .optional()
    .isIn(["light", "dark", "auto"])
    .withMessage("Theme must be light, dark, or auto"),
  body("notifications.emailEnabled")
    .optional()
    .isBoolean()
    .withMessage("Email notifications must be boolean"),
  body("notifications.smsEnabled")
    .optional()
    .isBoolean()
    .withMessage("SMS notifications must be boolean"),
  body("notifications.pushEnabled")
    .optional()
    .isBoolean()
    .withMessage("Push notifications must be boolean"),
  body("security.passwordMinLength")
    .optional()
    .isInt({ min: 6, max: 128 })
    .withMessage("Password minimum length must be between 6 and 128"),
  body("security.sessionTimeout")
    .optional()
    .isInt({ min: 15, max: 1440 })
    .withMessage("Session timeout must be between 15 and 1440 minutes"),
  body("security.maxLoginAttempts")
    .optional()
    .isInt({ min: 3, max: 10 })
    .withMessage("Max login attempts must be between 3 and 10"),
  body("features.attendanceAutoMark")
    .optional()
    .isBoolean()
    .withMessage("Attendance auto mark must be boolean"),
  body("features.feeAutoCalculation")
    .optional()
    .isBoolean()
    .withMessage("Fee auto calculation must be boolean"),
  body("features.examResultAutoPublish")
    .optional()
    .isBoolean()
    .withMessage("Exam result auto publish must be boolean"),
];

// Set current academic year validation
export const setCurrentAcademicYearValidation = [
  body("academicYearId")
    .exists()
    .isMongoId()
    .withMessage("Valid academic year ID is required"),
];

// Profile update validation
export const profileUpdateValidation = [
  body("firstName")
    .optional()
    .isString()
    .isLength({ min: 1, max: 50 })
    .withMessage("First name must be between 1 and 50 characters"),
  body("lastName")
    .optional()
    .isString()
    .isLength({ min: 0, max: 50 })
    .withMessage("Last name must be up to 50 characters"),
  body("phoneNumber")
    .optional()
    .isString()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage("Invalid phone number format"),
  body("avatarUrl")
    .optional()
    .isURL()
    .withMessage("Avatar URL must be a valid URL"),
  body("admissionNumber")
    .optional()
    .isString()
    .isLength({ min: 0, max: 50 })
    .withMessage("Admission number must be up to 50 characters"),
  body("employeeId")
    .optional()
    .isString()
    .isLength({ min: 0, max: 50 })
    .withMessage("Employee ID must be up to 50 characters"),
  body("className")
    .optional()
    .isString()
    .isLength({ min: 0, max: 50 })
    .withMessage("Class name must be up to 50 characters"),
  body("section")
    .optional()
    .isString()
    .isLength({ min: 0, max: 50 })
    .withMessage("Section must be up to 50 characters"),
  body("guardianName")
    .optional()
    .isString()
    .isLength({ min: 0, max: 100 })
    .withMessage("Guardian name must be up to 100 characters"),
];

// Change password validation
export const changePasswordValidation = [
  body("currentPassword")
    .exists()
    .isString()
    .isLength({ min: 1 })
    .withMessage("Current password is required"),
  body("newPassword")
    .exists()
    .isString()
    .isLength({ min: 8, max: 128 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage("New password must be 8-128 characters with at least one uppercase, one lowercase, and one number"),
];

// Audit logs query validation
export const auditLogsQueryValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
  query("userId")
    .optional()
    .isMongoId()
    .withMessage("Invalid user ID"),
  query("action")
    .optional()
    .isString()
    .isLength({ min: 1, max: 100 })
    .withMessage("Action must be a valid string"),
  query("entityType")
    .optional()
    .isString()
    .isLength({ min: 1, max: 100 })
    .withMessage("Entity type must be a valid string"),
  query("entityId")
    .optional()
    .isMongoId()
    .withMessage("Invalid entity ID"),
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid ISO date"),
  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid ISO date"),
  query("sortBy")
    .optional()
    .isIn(["timestamp", "action", "entityType", "userId"])
    .withMessage("Sort by must be timestamp, action, entityType, or userId"),
  query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("Sort order must be asc or desc"),
];