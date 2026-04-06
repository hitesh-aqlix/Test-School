import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  collectFeePayment,
  createFeeAssignment,
  createFeeStructure,
  deactivateFeeAssignment,
  deactivateFeeStructure,
  getFeeAssignmentById,
  getFeeModuleSummary,
  getFeeStructureById,
  getMyFeeLedger,
  getPendingFeeAssignments,
  getStudentFeeLedger,
  listFeeAssignments,
  listFeePayments,
  listFeeStructures,
  updateFeeAssignment,
  updateFeeAssignmentStatus,
  updateFeeStructure,
  updateFeeStructureStatus,
} from "../services/fees.service.js";

export const getFeesSummary = asyncHandler(async (req, res) => {
  const summary = await getFeeModuleSummary({
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fees summary fetched successfully.",
    data: summary,
  });
});

export const getFeeStructures = asyncHandler(async (req, res) => {
  const result = await listFeeStructures({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee structures fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getFeeStructure = asyncHandler(async (req, res) => {
  const record = await getFeeStructureById({
    structureId: req.params.structureId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee structure fetched successfully.",
    data: record,
  });
});

export const addFeeStructure = asyncHandler(async (req, res) => {
  const record = await createFeeStructure({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Fee structure created successfully.",
    data: record,
  });
});

export const editFeeStructure = asyncHandler(async (req, res) => {
  const record = await updateFeeStructure({
    structureId: req.params.structureId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee structure updated successfully.",
    data: record,
  });
});

export const editFeeStructureStatus = asyncHandler(async (req, res) => {
  const record = await updateFeeStructureStatus({
    structureId: req.params.structureId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee structure status updated successfully.",
    data: record,
  });
});

export const removeFeeStructure = asyncHandler(async (req, res) => {
  const record = await deactivateFeeStructure({
    structureId: req.params.structureId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee structure deactivated successfully.",
    data: record,
  });
});

export const getFeeAssignments = asyncHandler(async (req, res) => {
  const result = await listFeeAssignments({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee assignments fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getPendingAssignments = asyncHandler(async (req, res) => {
  const result = await getPendingFeeAssignments({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Pending fee assignments fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getFeeAssignment = asyncHandler(async (req, res) => {
  const record = await getFeeAssignmentById({
    assignmentId: req.params.assignmentId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee assignment fetched successfully.",
    data: record,
  });
});

export const addFeeAssignment = asyncHandler(async (req, res) => {
  const record = await createFeeAssignment({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Fee assignment created successfully.",
    data: record,
  });
});

export const editFeeAssignment = asyncHandler(async (req, res) => {
  const record = await updateFeeAssignment({
    assignmentId: req.params.assignmentId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee assignment updated successfully.",
    data: record,
  });
});

export const editFeeAssignmentStatus = asyncHandler(async (req, res) => {
  const record = await updateFeeAssignmentStatus({
    assignmentId: req.params.assignmentId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee assignment status updated successfully.",
    data: record,
  });
});

export const removeFeeAssignment = asyncHandler(async (req, res) => {
  const record = await deactivateFeeAssignment({
    assignmentId: req.params.assignmentId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee assignment deactivated successfully.",
    data: record,
  });
});

export const createFeePayment = asyncHandler(async (req, res) => {
  const record = await collectFeePayment({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Fee payment collected successfully.",
    data: record,
  });
});

export const getFeePayments = asyncHandler(async (req, res) => {
  const result = await listFeePayments({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee payments fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getStudentLedger = asyncHandler(async (req, res) => {
  const ledger = await getStudentFeeLedger({
    studentId: req.params.studentId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student fee ledger fetched successfully.",
    data: ledger,
  });
});

export const getMyLedger = asyncHandler(async (req, res) => {
  const ledger = await getMyFeeLedger(req.user);

  sendSuccess(res, {
    message: "Your fee ledger fetched successfully.",
    data: ledger,
  });
});
