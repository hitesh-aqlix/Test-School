import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  getStudentSummaryReport,
  getStaffSummaryReport,
  getAttendanceSummaryReport,
  getFeeSummaryReport,
  getExamSummaryReport,
  getTransportSummaryReport,
} from "../services/reports.service.js";

export const getStudentsReport = asyncHandler(async (req, res) => {
  const report = await getStudentSummaryReport({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student summary report fetched successfully.",
    data: report,
  });
});

export const getStaffReport = asyncHandler(async (req, res) => {
  const report = await getStaffSummaryReport({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff summary report fetched successfully.",
    data: report,
  });
});

export const getAttendanceReport = asyncHandler(async (req, res) => {
  const report = await getAttendanceSummaryReport({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Attendance summary report fetched successfully.",
    data: report,
  });
});

export const getFeeReport = asyncHandler(async (req, res) => {
  const report = await getFeeSummaryReport({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Fee summary report fetched successfully.",
    data: report,
  });
});

export const getExamReport = asyncHandler(async (req, res) => {
  const report = await getExamSummaryReport({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Exam summary report fetched successfully.",
    data: report,
  });
});

export const getTransportReport = asyncHandler(async (req, res) => {
  const report = await getTransportSummaryReport({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Transport summary report fetched successfully.",
    data: report,
  });
});
