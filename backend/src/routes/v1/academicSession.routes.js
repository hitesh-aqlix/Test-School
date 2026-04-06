import { Router } from "express";

import {
  getAcademicSessions,
  getAcademicSessionById,
  createAcademicSession,
  updateAcademicSession,
  deleteAcademicSession,
  setCurrentAcademicSession,
  createAcademicSessionValidation,
  updateAcademicSessionValidation,
} from "../../controllers/academicSession.controller.js";
import  authenticate  from "../../middlewares/authenticate.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all academic sessions (Admin/Staff)
router.get(
  "/",
  authorize({ roles: ["admin", "staff"] }),
  getAcademicSessions
);

// Get academic session by ID (Admin/Staff)
router.get(
  "/:sessionId",
  authorize({ roles: ["admin", "staff"] }),
  getAcademicSessionById
);

// Create academic session (Admin only)
router.post(
  "/",
  authorize({ roles: ["admin"] }),
  createAcademicSessionValidation,
  validateRequest,
  createAcademicSession
);

// Update academic session (Admin only)
router.put(
  "/:sessionId",
  authorize({ roles: ["admin"] }),
  updateAcademicSessionValidation,
  validateRequest,
  updateAcademicSession
);

// Delete academic session (Admin only)
router.delete(
  "/:sessionId",
  authorize({ roles: ["admin"] }),
  deleteAcademicSession
);

// Set current academic session (Admin only)
router.put(
  "/:sessionId/set-current",
  authorize({ roles: ["admin"] }),
  setCurrentAcademicSession
);

export default router;