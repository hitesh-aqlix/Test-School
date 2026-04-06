import { Router } from "express";
import { ROLES } from "../../constants/roles.js";
import {
  getAppSettings,
  updateAppSettings,
  getCurrentAcademicYear,
  setCurrentAcademicYear,
  getProfile,
  updateProfile,
  changePassword,
  getAuditLogs,
} from "../../controllers/settings.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  appSettingsUpdateValidation,
  setCurrentAcademicYearValidation,
  profileUpdateValidation,
  changePasswordValidation,
  auditLogsQueryValidation,
} from "../../validators/settings.validator.js";

const router = Router();

// App settings - Admin only
const adminOnly = authorize({ roles: [ROLES.ADMIN] });

// Profile and password - All authenticated users
const authenticatedUser = authorize({ roles: [ROLES.ADMIN, ROLES.STAFF, ROLES.STUDENT] });

// App Settings
router.get("/app", adminOnly, getAppSettings);
router.put("/app", adminOnly, appSettingsUpdateValidation, validateRequest, updateAppSettings);

// Academic Year Management
router.get("/academic-year/current", authenticatedUser, getCurrentAcademicYear);
router.put("/academic-year/current", adminOnly, setCurrentAcademicYearValidation, validateRequest, setCurrentAcademicYear);

// Profile Management
router.get("/profile", authenticatedUser, getProfile);
router.put("/profile", authenticatedUser, profileUpdateValidation, validateRequest, updateProfile);

// Password Management
router.put("/password", authenticatedUser, changePasswordValidation, validateRequest, changePassword);

// Audit Logs - Admin only
router.get("/audit", adminOnly, auditLogsQueryValidation, validateRequest, getAuditLogs);

export default router;