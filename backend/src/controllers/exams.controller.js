import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createExamSchedule,
  deactivateExamSchedule,
  getExamMarksRegister,
  getExamResultById,
  getExamScheduleById,
  getExamsSummary,
  getMyResults,
  getStudentResults,
  listClassResults,
  listExamSchedules,
  saveExamMarksRegister,
  updateExamSchedule,
  updateExamScheduleStatus,
} from "../services/exams.service.js";

export const getExamModuleSummary = asyncHandler(async (req, res) => {
  const summary = await getExamsSummary({
    user: req.user,
  });

  sendSuccess(res, {
    message: "Exams summary fetched successfully.",
    data: summary,
  });
});

export const getExamSchedules = asyncHandler(async (req, res) => {
  const result = await listExamSchedules({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Exam schedules fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getExamSchedule = asyncHandler(async (req, res) => {
  const record = await getExamScheduleById({
    scheduleId: req.params.scheduleId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Exam schedule fetched successfully.",
    data: record,
  });
});

export const addExamSchedule = asyncHandler(async (req, res) => {
  const record = await createExamSchedule({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Exam schedule created successfully.",
    data: record,
  });
});

export const editExamSchedule = asyncHandler(async (req, res) => {
  const record = await updateExamSchedule({
    scheduleId: req.params.scheduleId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Exam schedule updated successfully.",
    data: record,
  });
});

export const editExamScheduleStatus = asyncHandler(async (req, res) => {
  const record = await updateExamScheduleStatus({
    scheduleId: req.params.scheduleId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Exam schedule status updated successfully.",
    data: record,
  });
});

export const removeExamSchedule = asyncHandler(async (req, res) => {
  const record = await deactivateExamSchedule({
    scheduleId: req.params.scheduleId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Exam schedule deactivated successfully.",
    data: record,
  });
});

export const getMarksRegister = asyncHandler(async (req, res) => {
  const data = await getExamMarksRegister({
    scheduleId: req.params.scheduleId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Marks register fetched successfully.",
    data,
  });
});

export const saveMarksRegister = asyncHandler(async (req, res) => {
  const data = await saveExamMarksRegister({
    scheduleId: req.params.scheduleId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Marks register saved successfully.",
    data,
  });
});

export const getClassResultListing = asyncHandler(async (req, res) => {
  const result = await listClassResults({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Class results fetched successfully.",
    data: result.records,
    meta: {
      ...result.meta,
      summary: result.summary,
      schedule: result.schedule,
    },
  });
});

export const getExamResult = asyncHandler(async (req, res) => {
  const result = await getExamResultById({
    resultId: req.params.resultId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Exam result fetched successfully.",
    data: result,
  });
});

export const getStudentResultListing = asyncHandler(async (req, res) => {
  const result = await getStudentResults({
    studentId: req.params.studentId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student results fetched successfully.",
    data: result,
  });
});

export const getMyResultListing = asyncHandler(async (req, res) => {
  const result = await getMyResults(req.user);

  sendSuccess(res, {
    message: "Your results fetched successfully.",
    data: result,
  });
});
