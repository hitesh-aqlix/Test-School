import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createAcademicRecord,
  deactivateAcademicRecord,
  getAcademicCalendar,
  getAcademicRecordById,
  getAcademicsSummary,
  getStudentAcademicView,
  listAcademicRecords,
  updateAcademicRecord,
  updateAcademicRecordStatus,
} from "../services/academics.service.js";

export const getAcademicSummary = asyncHandler(async (req, res) => {
  const summary = await getAcademicsSummary({
    user: req.user,
  });

  sendSuccess(res, {
    message: "Academics summary fetched successfully.",
    data: summary,
  });
});

export const getAcademicCalendarView = asyncHandler(async (req, res) => {
  const calendar = await getAcademicCalendar({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Academic calendar fetched successfully.",
    data: calendar,
  });
});

export const getStudentAcademicOverview = asyncHandler(async (req, res) => {
  const overview = await getStudentAcademicView({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student academics view fetched successfully.",
    data: overview,
  });
});

export const getAcademicRecords = asyncHandler(async (req, res) => {
  const result = await listAcademicRecords({
    entityKey: req.params.entityKey,
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${result.definition.pluralLabel} fetched successfully.`,
    data: result.records,
    meta: result.meta,
  });
});

export const createAcademicRecordEntry = asyncHandler(async (req, res) => {
  const record = await createAcademicRecord({
    entityKey: req.params.entityKey,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: `${record.entityLabel} created successfully.`,
    data: record,
  });
});

export const getAcademicRecord = asyncHandler(async (req, res) => {
  const record = await getAcademicRecordById({
    entityKey: req.params.entityKey,
    recordId: req.params.recordId,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${record.entityLabel} fetched successfully.`,
    data: record,
  });
});

export const updateAcademicRecordEntry = asyncHandler(async (req, res) => {
  const record = await updateAcademicRecord({
    entityKey: req.params.entityKey,
    recordId: req.params.recordId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${record.entityLabel} updated successfully.`,
    data: record,
  });
});

export const updateAcademicRecordEntryStatus = asyncHandler(async (req, res) => {
  const record = await updateAcademicRecordStatus({
    entityKey: req.params.entityKey,
    recordId: req.params.recordId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${record.entityLabel} status updated successfully.`,
    data: record,
  });
});

export const deactivateAcademicRecordEntry = asyncHandler(async (req, res) => {
  const record = await deactivateAcademicRecord({
    entityKey: req.params.entityKey,
    recordId: req.params.recordId,
    user: req.user,
  });

  sendSuccess(res, {
    message: `${record.entityLabel} deactivated successfully.`,
    data: record,
  });
});

