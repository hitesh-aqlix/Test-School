import { Router } from "express";

import { PERMISSIONS } from "../../constants/permissions.js";
import { ROLES } from "../../constants/roles.js";
import {
  addStudentTransportAssignment,
  addTransportDriver,
  addTransportLocation,
  addTransportRoute,
  addTransportVehicle,
  editStudentTransportAssignment,
  editStudentTransportAssignmentStatus,
  editTransportDriver,
  editTransportDriverStatus,
  editTransportLocation,
  editTransportLocationStatus,
  editTransportRoute,
  editTransportRouteStatus,
  editTransportVehicle,
  editTransportVehicleStatus,
  getMyTransportDetails,
  getStudentTransportAssignment,
  getStudentTransportAssignments,
  getTransportDriver,
  getTransportDrivers,
  getTransportLocation,
  getTransportLocations,
  getTransportRoute,
  getTransportRoutes,
  getTransportRouteStudents,
  getTransportSummary,
  getTransportVehicle,
  getTransportVehicles,
  removeStudentTransportAssignment,
  removeTransportDriver,
  removeTransportLocation,
  removeTransportRoute,
  removeTransportVehicle,
} from "../../controllers/transport.controller.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  routeStudentsValidation,
  transportAssignmentBodyValidation,
  transportAssignmentIdValidation,
  transportAssignmentListValidation,
  transportAssignmentStatusValidation,
  transportDriverBodyValidation,
  transportDriverIdValidation,
  transportDriverListValidation,
  transportDriverStatusValidation,
  transportLocationBodyValidation,
  transportLocationIdValidation,
  transportLocationListValidation,
  transportLocationStatusValidation,
  transportRouteBodyValidation,
  transportRouteIdValidation,
  transportRouteListValidation,
  transportRouteStatusValidation,
  transportVehicleBodyValidation,
  transportVehicleIdValidation,
  transportVehicleListValidation,
  transportVehicleStatusValidation,
} from "../../validators/transport.validator.js";

const router = Router();

const transportReadAccess = {
  roles: [ROLES.ADMIN, ROLES.STAFF],
  permissions: [PERMISSIONS.TRANSPORT_READ],
};

const transportManageAccess = {
  roles: [ROLES.ADMIN, ROLES.STAFF],
  permissions: [PERMISSIONS.TRANSPORT_MANAGE],
};

const transportAssignAccess = {
  roles: [ROLES.ADMIN, ROLES.STAFF],
  permissions: [PERMISSIONS.TRANSPORT_ASSIGN],
};

router.get("/summary", authorize(transportReadAccess), getTransportSummary);

router.get(
  "/locations",
  authorize(transportReadAccess),
  transportLocationListValidation,
  validateRequest,
  getTransportLocations,
);
router.post(
  "/locations",
  authorize(transportManageAccess),
  transportLocationBodyValidation,
  validateRequest,
  addTransportLocation,
);
router.get(
  "/locations/:locationId",
  authorize(transportReadAccess),
  transportLocationIdValidation,
  validateRequest,
  getTransportLocation,
);
router.put(
  "/locations/:locationId",
  authorize(transportManageAccess),
  [...transportLocationIdValidation, ...transportLocationBodyValidation],
  validateRequest,
  editTransportLocation,
);
router.patch(
  "/locations/:locationId/status",
  authorize(transportManageAccess),
  transportLocationStatusValidation,
  validateRequest,
  editTransportLocationStatus,
);
router.delete(
  "/locations/:locationId",
  authorize(transportManageAccess),
  transportLocationIdValidation,
  validateRequest,
  removeTransportLocation,
);

router.get(
  "/vehicles",
  authorize(transportReadAccess),
  transportVehicleListValidation,
  validateRequest,
  getTransportVehicles,
);
router.post(
  "/vehicles",
  authorize(transportManageAccess),
  transportVehicleBodyValidation,
  validateRequest,
  addTransportVehicle,
);
router.get(
  "/vehicles/:vehicleId",
  authorize(transportReadAccess),
  transportVehicleIdValidation,
  validateRequest,
  getTransportVehicle,
);
router.put(
  "/vehicles/:vehicleId",
  authorize(transportManageAccess),
  [...transportVehicleIdValidation, ...transportVehicleBodyValidation],
  validateRequest,
  editTransportVehicle,
);
router.patch(
  "/vehicles/:vehicleId/status",
  authorize(transportManageAccess),
  transportVehicleStatusValidation,
  validateRequest,
  editTransportVehicleStatus,
);
router.delete(
  "/vehicles/:vehicleId",
  authorize(transportManageAccess),
  transportVehicleIdValidation,
  validateRequest,
  removeTransportVehicle,
);

router.get(
  "/drivers",
  authorize(transportReadAccess),
  transportDriverListValidation,
  validateRequest,
  getTransportDrivers,
);
router.post(
  "/drivers",
  authorize(transportManageAccess),
  transportDriverBodyValidation,
  validateRequest,
  addTransportDriver,
);
router.get(
  "/drivers/:driverId",
  authorize(transportReadAccess),
  transportDriverIdValidation,
  validateRequest,
  getTransportDriver,
);
router.put(
  "/drivers/:driverId",
  authorize(transportManageAccess),
  [...transportDriverIdValidation, ...transportDriverBodyValidation],
  validateRequest,
  editTransportDriver,
);
router.patch(
  "/drivers/:driverId/status",
  authorize(transportManageAccess),
  transportDriverStatusValidation,
  validateRequest,
  editTransportDriverStatus,
);
router.delete(
  "/drivers/:driverId",
  authorize(transportManageAccess),
  transportDriverIdValidation,
  validateRequest,
  removeTransportDriver,
);

router.get(
  "/routes",
  authorize(transportReadAccess),
  transportRouteListValidation,
  validateRequest,
  getTransportRoutes,
);
router.post(
  "/routes",
  authorize(transportManageAccess),
  transportRouteBodyValidation,
  validateRequest,
  addTransportRoute,
);
router.get(
  "/routes/:routeId",
  authorize(transportReadAccess),
  transportRouteIdValidation,
  validateRequest,
  getTransportRoute,
);
router.put(
  "/routes/:routeId",
  authorize(transportManageAccess),
  [...transportRouteIdValidation, ...transportRouteBodyValidation],
  validateRequest,
  editTransportRoute,
);
router.patch(
  "/routes/:routeId/status",
  authorize(transportManageAccess),
  transportRouteStatusValidation,
  validateRequest,
  editTransportRouteStatus,
);
router.delete(
  "/routes/:routeId",
  authorize(transportManageAccess),
  transportRouteIdValidation,
  validateRequest,
  removeTransportRoute,
);
router.get(
  "/routes/:routeId/students",
  authorize(transportReadAccess),
  routeStudentsValidation,
  validateRequest,
  getTransportRouteStudents,
);

router.get(
  "/assignments",
  authorize(transportReadAccess),
  transportAssignmentListValidation,
  validateRequest,
  getStudentTransportAssignments,
);
router.post(
  "/assignments",
  authorize(transportAssignAccess),
  transportAssignmentBodyValidation,
  validateRequest,
  addStudentTransportAssignment,
);
router.get(
  "/assignments/me",
  authorize({ roles: [ROLES.STUDENT] }),
  getMyTransportDetails,
);
router.get(
  "/assignments/:assignmentId",
  authorize(transportReadAccess),
  transportAssignmentIdValidation,
  validateRequest,
  getStudentTransportAssignment,
);
router.put(
  "/assignments/:assignmentId",
  authorize(transportAssignAccess),
  [...transportAssignmentIdValidation, ...transportAssignmentBodyValidation],
  validateRequest,
  editStudentTransportAssignment,
);
router.patch(
  "/assignments/:assignmentId/status",
  authorize(transportAssignAccess),
  transportAssignmentStatusValidation,
  validateRequest,
  editStudentTransportAssignmentStatus,
);
router.delete(
  "/assignments/:assignmentId",
  authorize(transportAssignAccess),
  transportAssignmentIdValidation,
  validateRequest,
  removeStudentTransportAssignment,
);

export default router;
