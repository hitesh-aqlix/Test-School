import { Router } from "express";

import { PERMISSIONS } from "../../constants/permissions.js";
import { ROLES } from "../../constants/roles.js";
import {
  addFeeAssignment,
  addFeeStructure,
  createFeePayment,
  editFeeAssignment,
  editFeeAssignmentStatus,
  editFeeStructure,
  editFeeStructureStatus,
  getFeeAssignment,
  getFeeAssignments,
  getFeePayments,
  getFeesSummary,
  getFeeStructure,
  getFeeStructures,
  getMyLedger,
  getPendingAssignments,
  getStudentLedger,
  removeFeeAssignment,
  removeFeeStructure,
} from "../../controllers/fees.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  feeAssignmentBodyValidation,
  feeAssignmentIdValidation,
  feeAssignmentListValidation,
  feeAssignmentStatusValidation,
  feeLedgerStudentValidation,
  feePaymentBodyValidation,
  feePaymentListValidation,
  feeStructureBodyValidation,
  feeStructureIdValidation,
  feeStructureListValidation,
  feeStructureStatusValidation,
} from "../../validators/fees.validator.js";

const router = Router();

router.get(
  "/summary",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_READ],
  }),
  getFeesSummary,
);

router.get(
  "/structures",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_READ],
  }),
  feeStructureListValidation,
  validateRequest,
  getFeeStructures,
);

router.post(
  "/structures",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_STRUCTURE_MANAGE],
  }),
  feeStructureBodyValidation,
  validateRequest,
  addFeeStructure,
);

router.get(
  "/structures/:structureId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_READ],
  }),
  feeStructureIdValidation,
  validateRequest,
  getFeeStructure,
);

router.put(
  "/structures/:structureId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_STRUCTURE_MANAGE],
  }),
  [...feeStructureIdValidation, ...feeStructureBodyValidation],
  validateRequest,
  editFeeStructure,
);

router.patch(
  "/structures/:structureId/status",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_STRUCTURE_MANAGE],
  }),
  feeStructureStatusValidation,
  validateRequest,
  editFeeStructureStatus,
);

router.delete(
  "/structures/:structureId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_STRUCTURE_MANAGE],
  }),
  feeStructureIdValidation,
  validateRequest,
  removeFeeStructure,
);

router.get(
  "/assignments/pending",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_READ],
  }),
  feeAssignmentListValidation,
  validateRequest,
  getPendingAssignments,
);

router.get(
  "/assignments",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_READ],
  }),
  feeAssignmentListValidation,
  validateRequest,
  getFeeAssignments,
);

router.post(
  "/assignments",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_ASSIGN],
  }),
  feeAssignmentBodyValidation,
  validateRequest,
  addFeeAssignment,
);

router.get(
  "/assignments/:assignmentId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_READ],
  }),
  feeAssignmentIdValidation,
  validateRequest,
  getFeeAssignment,
);

router.put(
  "/assignments/:assignmentId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_ASSIGN],
  }),
  [...feeAssignmentIdValidation, ...feeAssignmentBodyValidation],
  validateRequest,
  editFeeAssignment,
);

router.patch(
  "/assignments/:assignmentId/status",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_ASSIGN],
  }),
  feeAssignmentStatusValidation,
  validateRequest,
  editFeeAssignmentStatus,
);

router.delete(
  "/assignments/:assignmentId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_ASSIGN],
  }),
  feeAssignmentIdValidation,
  validateRequest,
  removeFeeAssignment,
);

router.get(
  "/payments",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_READ],
  }),
  feePaymentListValidation,
  validateRequest,
  getFeePayments,
);

router.post(
  "/payments",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_COLLECT],
  }),
  feePaymentBodyValidation,
  validateRequest,
  createFeePayment,
);

router.get(
  "/ledger/students/:studentId",
  authorize({
    roles: [ROLES.ADMIN, ROLES.STAFF],
    permissions: [PERMISSIONS.FEES_READ],
  }),
  feeLedgerStudentValidation,
  validateRequest,
  getStudentLedger,
);

router.get(
  "/ledger/me",
  authorize({ roles: [ROLES.STUDENT] }),
  getMyLedger,
);

export default router;
