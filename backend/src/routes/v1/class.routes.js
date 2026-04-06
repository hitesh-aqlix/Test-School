import express from "express";
import {
  getClasses,
  getClassesBySession,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
  createClassValidation,
  updateClassValidation,
} from "../../controllers/class.controller.js";
import authenticate from "../../middlewares/authenticate.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all classes (Admin/Staff)
router.get(
  "/",
  authorize({ roles: ["admin", "staff"] }),
  getClasses
);

// Get classes by session (Admin/Staff)
router.get(
  "/session/:sessionId",
  authorize({ roles: ["admin", "staff"] }),
  getClassesBySession
);

// Get class by ID (Admin/Staff)
router.get(
  "/:classId",
  authorize({ roles: ["admin", "staff"] }),
  getClassById
);

// Create class (Admin only)
router.post(
  "/",
  authorize({ roles: ["admin"] }),
  createClassValidation,
  validateRequest,
  createClass
);

// Update class (Admin only)
router.put(
  "/:classId",
  authorize({ roles: ["admin"] }),
  updateClassValidation,
  validateRequest,
  updateClass
);

// Delete class (Admin only)
router.delete(
  "/:classId",
  authorize({ roles: ["admin"] }),
  deleteClass
);

export default router;