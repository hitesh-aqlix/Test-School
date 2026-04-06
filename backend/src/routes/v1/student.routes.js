import { Router } from "express";

import {
  createStudentRecord,
  deactivateStudentRecord,
  getMyStudentRecord,
  getStudentRecord,
  getStudents,
  updateStudentRecord,
  updateStudentRecordStatus,
} from "../../controllers/student.controller.js";
import { PERMISSIONS } from "../../constants/permissions.js";
import { ROLES } from "../../constants/roles.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  createStudentValidation,
  listStudentsValidation,
  studentIdValidation,
  updateStudentStatusValidation,
  updateStudentValidation,
} from "../../validators/student.validator.js";

const router = Router();

router.get(
  "/me",
  authorize({ roles: [ROLES.STUDENT] }),
  getMyStudentRecord,
);

router.get(
  "/",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  listStudentsValidation,
  validateRequest,
  getStudents,
);
router.post(
  "/",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.STUDENTS_CREATE],
  }),
  createStudentValidation,
  validateRequest,
  createStudentRecord,
);
router.get(
  "/:studentId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  studentIdValidation,
  validateRequest,
  getStudentRecord,
);
router.patch(
  "/:studentId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.STUDENTS_UPDATE],
  }),
  studentIdValidation,
  updateStudentValidation,
  validateRequest,
  updateStudentRecord,
);
router.patch(
  "/:studentId/status",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.STUDENTS_UPDATE],
  }),
  updateStudentStatusValidation,
  validateRequest,
  updateStudentRecordStatus,
);
router.delete(
  "/:studentId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.STUDENTS_DELETE],
  }),
  studentIdValidation,
  validateRequest,
  deactivateStudentRecord,
);

export default router;

