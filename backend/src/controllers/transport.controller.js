import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createStudentTransportAssignment,
  createTransportDriver,
  createTransportLocation,
  createTransportRoute,
  createTransportVehicle,
  deactivateStudentTransportAssignment,
  deactivateTransportDriver,
  deactivateTransportLocation,
  deactivateTransportRoute,
  deactivateTransportVehicle,
  getMyTransportAssignment,
  getStudentTransportAssignmentById,
  getTransportDriverById,
  getTransportLocationById,
  getTransportModuleSummary,
  getTransportRouteById,
  getTransportVehicleById,
  listRouteStudents,
  listStudentTransportAssignments,
  listTransportDrivers,
  listTransportLocations,
  listTransportRoutes,
  listTransportVehicles,
  updateStudentTransportAssignment,
  updateStudentTransportAssignmentStatus,
  updateTransportDriver,
  updateTransportDriverStatus,
  updateTransportLocation,
  updateTransportLocationStatus,
  updateTransportRoute,
  updateTransportRouteStatus,
  updateTransportVehicle,
  updateTransportVehicleStatus,
} from "../services/transport.service.js";

const sendCollection = (res, message, result) =>
  sendSuccess(res, {
    message,
    data: result.records,
    meta: result.meta,
  });

const sendDetail = (res, message, data, statusCode = 200) =>
  sendSuccess(res, {
    statusCode,
    message,
    data,
  });

export const getTransportSummary = asyncHandler(async (req, res) => {
  const summary = await getTransportModuleSummary({
    user: req.user,
  });

  sendDetail(res, "Transport summary fetched successfully.", summary);
});

export const getTransportLocations = asyncHandler(async (req, res) => {
  const result = await listTransportLocations({
    query: req.query,
    user: req.user,
  });

  sendCollection(res, "Transport locations fetched successfully.", result);
});

export const getTransportLocation = asyncHandler(async (req, res) => {
  const record = await getTransportLocationById({
    locationId: req.params.locationId,
    user: req.user,
  });

  sendDetail(res, "Transport location fetched successfully.", record);
});

export const addTransportLocation = asyncHandler(async (req, res) => {
  const record = await createTransportLocation({
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport location created successfully.", record, 201);
});

export const editTransportLocation = asyncHandler(async (req, res) => {
  const record = await updateTransportLocation({
    locationId: req.params.locationId,
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport location updated successfully.", record);
});

export const editTransportLocationStatus = asyncHandler(async (req, res) => {
  const record = await updateTransportLocationStatus({
    locationId: req.params.locationId,
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport location status updated successfully.", record);
});

export const removeTransportLocation = asyncHandler(async (req, res) => {
  const record = await deactivateTransportLocation({
    locationId: req.params.locationId,
    user: req.user,
  });

  sendDetail(res, "Transport location deactivated successfully.", record);
});

export const getTransportVehicles = asyncHandler(async (req, res) => {
  const result = await listTransportVehicles({
    query: req.query,
    user: req.user,
  });

  sendCollection(res, "Transport vehicles fetched successfully.", result);
});

export const getTransportVehicle = asyncHandler(async (req, res) => {
  const record = await getTransportVehicleById({
    vehicleId: req.params.vehicleId,
    user: req.user,
  });

  sendDetail(res, "Transport vehicle fetched successfully.", record);
});

export const addTransportVehicle = asyncHandler(async (req, res) => {
  const record = await createTransportVehicle({
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport vehicle created successfully.", record, 201);
});

export const editTransportVehicle = asyncHandler(async (req, res) => {
  const record = await updateTransportVehicle({
    vehicleId: req.params.vehicleId,
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport vehicle updated successfully.", record);
});

export const editTransportVehicleStatus = asyncHandler(async (req, res) => {
  const record = await updateTransportVehicleStatus({
    vehicleId: req.params.vehicleId,
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport vehicle status updated successfully.", record);
});

export const removeTransportVehicle = asyncHandler(async (req, res) => {
  const record = await deactivateTransportVehicle({
    vehicleId: req.params.vehicleId,
    user: req.user,
  });

  sendDetail(res, "Transport vehicle deactivated successfully.", record);
});

export const getTransportDrivers = asyncHandler(async (req, res) => {
  const result = await listTransportDrivers({
    query: req.query,
    user: req.user,
  });

  sendCollection(res, "Transport drivers fetched successfully.", result);
});

export const getTransportDriver = asyncHandler(async (req, res) => {
  const record = await getTransportDriverById({
    driverId: req.params.driverId,
    user: req.user,
  });

  sendDetail(res, "Transport driver fetched successfully.", record);
});

export const addTransportDriver = asyncHandler(async (req, res) => {
  const record = await createTransportDriver({
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport driver created successfully.", record, 201);
});

export const editTransportDriver = asyncHandler(async (req, res) => {
  const record = await updateTransportDriver({
    driverId: req.params.driverId,
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport driver updated successfully.", record);
});

export const editTransportDriverStatus = asyncHandler(async (req, res) => {
  const record = await updateTransportDriverStatus({
    driverId: req.params.driverId,
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport driver status updated successfully.", record);
});

export const removeTransportDriver = asyncHandler(async (req, res) => {
  const record = await deactivateTransportDriver({
    driverId: req.params.driverId,
    user: req.user,
  });

  sendDetail(res, "Transport driver deactivated successfully.", record);
});

export const getTransportRoutes = asyncHandler(async (req, res) => {
  const result = await listTransportRoutes({
    query: req.query,
    user: req.user,
  });

  sendCollection(res, "Transport routes fetched successfully.", result);
});

export const getTransportRoute = asyncHandler(async (req, res) => {
  const record = await getTransportRouteById({
    routeId: req.params.routeId,
    user: req.user,
  });

  sendDetail(res, "Transport route fetched successfully.", record);
});

export const addTransportRoute = asyncHandler(async (req, res) => {
  const record = await createTransportRoute({
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport route created successfully.", record, 201);
});

export const editTransportRoute = asyncHandler(async (req, res) => {
  const record = await updateTransportRoute({
    routeId: req.params.routeId,
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport route updated successfully.", record);
});

export const editTransportRouteStatus = asyncHandler(async (req, res) => {
  const record = await updateTransportRouteStatus({
    routeId: req.params.routeId,
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Transport route status updated successfully.", record);
});

export const removeTransportRoute = asyncHandler(async (req, res) => {
  const record = await deactivateTransportRoute({
    routeId: req.params.routeId,
    user: req.user,
  });

  sendDetail(res, "Transport route deactivated successfully.", record);
});

export const getTransportRouteStudents = asyncHandler(async (req, res) => {
  const result = await listRouteStudents({
    routeId: req.params.routeId,
    query: req.query,
    user: req.user,
  });

  sendCollection(res, "Transport route students fetched successfully.", result);
});

export const getStudentTransportAssignments = asyncHandler(async (req, res) => {
  const result = await listStudentTransportAssignments({
    query: req.query,
    user: req.user,
  });

  sendCollection(
    res,
    "Student transport assignments fetched successfully.",
    result,
  );
});

export const getStudentTransportAssignment = asyncHandler(async (req, res) => {
  const record = await getStudentTransportAssignmentById({
    assignmentId: req.params.assignmentId,
    user: req.user,
  });

  sendDetail(res, "Student transport assignment fetched successfully.", record);
});

export const addStudentTransportAssignment = asyncHandler(async (req, res) => {
  const record = await createStudentTransportAssignment({
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Student transport assignment created successfully.", record, 201);
});

export const editStudentTransportAssignment = asyncHandler(async (req, res) => {
  const record = await updateStudentTransportAssignment({
    assignmentId: req.params.assignmentId,
    input: req.body,
    user: req.user,
  });

  sendDetail(res, "Student transport assignment updated successfully.", record);
});

export const editStudentTransportAssignmentStatus = asyncHandler(
  async (req, res) => {
    const record = await updateStudentTransportAssignmentStatus({
      assignmentId: req.params.assignmentId,
      input: req.body,
      user: req.user,
    });

    sendDetail(
      res,
      "Student transport assignment status updated successfully.",
      record,
    );
  },
);

export const removeStudentTransportAssignment = asyncHandler(async (req, res) => {
  const record = await deactivateStudentTransportAssignment({
    assignmentId: req.params.assignmentId,
    user: req.user,
  });

  sendDetail(
    res,
    "Student transport assignment deactivated successfully.",
    record,
  );
});

export const getMyTransportDetails = asyncHandler(async (req, res) => {
  const record = await getMyTransportAssignment(req.user);

  sendDetail(res, "Your transport details fetched successfully.", record);
});
