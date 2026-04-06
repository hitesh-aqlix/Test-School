import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createStudent,
  deactivateStudent,
  getStudentById,
  getStudentSelfProfile,
  listStudents,
  updateStudent,
  updateStudentStatus,
} from "../services/student.service.js";

export const getStudents = asyncHandler(async (req, res) => {
  const result = await listStudents({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Students fetched successfully.",
    data: result.students,
    meta: result.meta,
  });
});

export const createStudentRecord = asyncHandler(async (req, res) => {
  const student = await createStudent({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Student admitted successfully.",
    data: student,
  });
});

export const getStudentRecord = asyncHandler(async (req, res) => {
  const student = await getStudentById({
    studentId: req.params.studentId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student fetched successfully.",
    data: student,
  });
});

export const getMyStudentRecord = asyncHandler(async (req, res) => {
  const student = await getStudentSelfProfile(req.user);

  sendSuccess(res, {
    message: "Student profile fetched successfully.",
    data: student,
  });
});

export const updateStudentRecord = asyncHandler(async (req, res) => {
  const student = await updateStudent({
    studentId: req.params.studentId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student updated successfully.",
    data: student,
  });
});

export const updateStudentRecordStatus = asyncHandler(async (req, res) => {
  const student = await updateStudentStatus({
    studentId: req.params.studentId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student status updated successfully.",
    data: student,
  });
});

export const deactivateStudentRecord = asyncHandler(async (req, res) => {
  const student = await deactivateStudent({
    studentId: req.params.studentId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student deactivated successfully.",
    data: student,
  });
});

