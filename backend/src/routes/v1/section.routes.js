import express from "express";
import {
  getSections,
  getSectionsByClass,
  getSectionById,
  createSection,
  updateSection,
  deleteSection,
  assignClassTeacher,
  removeClassTeacher,
  createSectionValidation,
  updateSectionValidation,
  assignClassTeacherValidation,
} from "../../controllers/section.controller.js";
import authenticate from "../../middlewares/authenticate.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all sections (Admin/Staff)
router.get(
  "/",
  authorize({ roles: ["admin", "staff"] }),
  getSections
);

// Get sections by class (Admin/Staff)
router.get(
  "/class/:classId",
  authorize({ roles: ["admin", "staff"] }),
  getSectionsByClass
);

// Get section by ID (Admin/Staff)
router.get(
  "/:sectionId",
  authorize({ roles: ["admin", "staff"] }),
  getSectionById
);

// Create section (Admin only)
router.post(
  "/",
  authorize({ roles: ["admin"] }),
  createSectionValidation,
  validateRequest,
  createSection
);

// Update section (Admin only)
router.put(
  "/:sectionId",
  authorize({ roles: ["admin"] }),
  updateSectionValidation,
  validateRequest,
  updateSection
);

// Delete section (Admin only)
router.delete(
  "/:sectionId",
  authorize({ roles: ["admin"] }),
  deleteSection
);

// Assign class teacher (Admin only)
router.put(
  "/:sectionId/assign-teacher",
  authorize({ roles: ["admin"] }),
  assignClassTeacherValidation,
  validateRequest,
  assignClassTeacher
);

// Remove class teacher (Admin only)
router.put(
  "/:sectionId/remove-teacher",
  authorize({ roles: ["admin"] }),
  removeClassTeacher
);

export default router;