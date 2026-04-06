import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createClassTimetable,
  createPeriodMaster,
  deactivateClassTimetable,
  deactivatePeriodMaster,
  getClassTimetableById,
  getPeriodMasterById,
  getStudentTimetableView,
  getTeacherTimetableView,
  getTimetableSummary,
  listClassTimetables,
  listPeriodMasters,
  updateClassTimetable,
  updateClassTimetableStatus,
  updatePeriodMaster,
  updatePeriodMasterStatus,
} from "../services/timetable.service.js";

export const getTimetableModuleSummary = asyncHandler(async (req, res) => {
  const summary = await getTimetableSummary({
    user: req.user,
  });

  sendSuccess(res, {
    message: "Timetable summary fetched successfully.",
    data: summary,
  });
});

export const getPeriodMasterRecords = asyncHandler(async (req, res) => {
  const result = await listPeriodMasters({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Period masters fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const createPeriodMasterRecord = asyncHandler(async (req, res) => {
  const record = await createPeriodMaster({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Period master created successfully.",
    data: record,
  });
});

export const getPeriodMasterRecord = asyncHandler(async (req, res) => {
  const record = await getPeriodMasterById({
    periodId: req.params.periodId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Period master fetched successfully.",
    data: record,
  });
});

export const updatePeriodMasterRecord = asyncHandler(async (req, res) => {
  const record = await updatePeriodMaster({
    periodId: req.params.periodId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Period master updated successfully.",
    data: record,
  });
});

export const updatePeriodMasterRecordStatus = asyncHandler(async (req, res) => {
  const record = await updatePeriodMasterStatus({
    periodId: req.params.periodId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Period master status updated successfully.",
    data: record,
  });
});

export const deactivatePeriodMasterRecord = asyncHandler(async (req, res) => {
  const record = await deactivatePeriodMaster({
    periodId: req.params.periodId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Period master deactivated successfully.",
    data: record,
  });
});

export const getClassTimetableRecords = asyncHandler(async (req, res) => {
  const result = await listClassTimetables({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Class timetables fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const createClassTimetableRecord = asyncHandler(async (req, res) => {
  const record = await createClassTimetable({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Class timetable created successfully.",
    data: record,
  });
});

export const getClassTimetableRecord = asyncHandler(async (req, res) => {
  const record = await getClassTimetableById({
    timetableId: req.params.timetableId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Class timetable fetched successfully.",
    data: record,
  });
});

export const updateClassTimetableRecord = asyncHandler(async (req, res) => {
  const record = await updateClassTimetable({
    timetableId: req.params.timetableId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Class timetable updated successfully.",
    data: record,
  });
});

export const updateClassTimetableRecordStatus = asyncHandler(async (req, res) => {
  const record = await updateClassTimetableStatus({
    timetableId: req.params.timetableId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Class timetable status updated successfully.",
    data: record,
  });
});

export const deactivateClassTimetableRecord = asyncHandler(async (req, res) => {
  const record = await deactivateClassTimetable({
    timetableId: req.params.timetableId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Class timetable deactivated successfully.",
    data: record,
  });
});

export const getTeacherTimetableRecords = asyncHandler(async (req, res) => {
  const result = await getTeacherTimetableView({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Teacher timetables fetched successfully.",
    data: result,
  });
});

export const getMyTeacherTimetable = asyncHandler(async (req, res) => {
  const result = await getTeacherTimetableView({
    query: req.query,
    user: req.user,
    selfOnly: true,
  });

  sendSuccess(res, {
    message: "Your timetable fetched successfully.",
    data: result,
  });
});

export const getMyStudentTimetable = asyncHandler(async (req, res) => {
  const result = await getStudentTimetableView({
    user: req.user,
  });

  sendSuccess(res, {
    message: "Your class timetable fetched successfully.",
    data: result,
  });
});
