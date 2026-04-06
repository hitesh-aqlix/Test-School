import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  getAbsentStudentList,
  getAttendanceDashboardSummary,
  getMyStudentAttendance,
  getStaffAttendanceHistory,
  getStaffAttendanceRegister,
  getStudentAttendanceHistory,
  getStudentAttendanceRegister,
  listStaffAttendanceRecords,
  listStudentAttendanceRecords,
  markStaffAttendanceRegister,
  markStudentAttendanceRegister,
} from "../services/attendance.service.js";

export const getAttendanceSummary = asyncHandler(async (req, res) => {
  const summary = await getAttendanceDashboardSummary({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Attendance summary fetched successfully.",
    data: summary,
  });
});

export const getStudentRegister = asyncHandler(async (req, res) => {
  const register = await getStudentAttendanceRegister({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student attendance register fetched successfully.",
    data: register,
  });
});

export const markStudentRegister = asyncHandler(async (req, res) => {
  const register = await markStudentAttendanceRegister({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student attendance saved successfully.",
    data: register,
  });
});

export const getStudentAttendanceRecords = asyncHandler(async (req, res) => {
  const result = await listStudentAttendanceRecords({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student attendance records fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getStudentAttendanceHistoryRecord = asyncHandler(async (req, res) => {
  const history = await getStudentAttendanceHistory({
    studentId: req.params.studentId,
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student attendance history fetched successfully.",
    data: history,
  });
});

export const getMyAttendance = asyncHandler(async (req, res) => {
  const history = await getMyStudentAttendance({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Your attendance history fetched successfully.",
    data: history,
  });
});

export const getAbsentStudents = asyncHandler(async (req, res) => {
  const result = await getAbsentStudentList({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Absent student list fetched successfully.",
    data: result.records,
    meta: {
      date: result.date,
      total: result.records.length,
    },
  });
});

export const getStaffRegister = asyncHandler(async (req, res) => {
  const register = await getStaffAttendanceRegister({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff attendance register fetched successfully.",
    data: register,
  });
});

export const markStaffRegister = asyncHandler(async (req, res) => {
  const register = await markStaffAttendanceRegister({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff attendance saved successfully.",
    data: register,
  });
});

export const getStaffAttendanceRecords = asyncHandler(async (req, res) => {
  const result = await listStaffAttendanceRecords({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff attendance records fetched successfully.",
    data: result.records,
    meta: result.meta,
  });
});

export const getStaffAttendanceHistoryRecord = asyncHandler(async (req, res) => {
  const history = await getStaffAttendanceHistory({
    staffId: req.params.staffId,
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff attendance history fetched successfully.",
    data: history,
  });
});
