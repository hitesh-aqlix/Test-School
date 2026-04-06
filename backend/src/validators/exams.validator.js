import { body, param, query } from "express-validator";

import {
  EXAM_RESULT_RECORD_STATUS_VALUES,
  EXAM_SCHEDULE_STATUS_VALUES,
  EXAM_SUBJECT_ATTENDANCE_VALUES,
} from "../constants/exams.js";

const stringBodyField = (field, label, { required = false, max = 200 } = {}) => {
  let validator = body(field).trim();

  if (required) {
    validator = validator.notEmpty().withMessage(`${label} is required.`);
  } else {
    validator = validator.optional({ nullable: true });
  }

  return validator
    .isString()
    .withMessage(`${label} must be a string.`)
    .isLength({ max })
    .withMessage(`${label} must be ${max} characters or fewer.`);
};

const stringQueryField = (field, label, { max = 200 } = {}) =>
  query(field)
    .optional()
    .isString()
    .withMessage(`${label} must be a string.`)
    .isLength({ max })
    .withMessage(`${label} must be ${max} characters or fewer.`);

const paginationValidation = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

const subjectScheduleValidation = [
  stringBodyField("subjectSchedules.*.subjectName", "Subject name", {
    required: true,
    max: 120,
  }),
  stringBodyField("subjectSchedules.*.subjectCode", "Subject code", { max: 80 }),
  body("subjectSchedules.*.examDate")
    .notEmpty()
    .withMessage("Subject exam date is required.")
    .isISO8601()
    .withMessage("Subject exam date must be valid."),
  stringBodyField("subjectSchedules.*.startTime", "Start time", { max: 20 }),
  stringBodyField("subjectSchedules.*.endTime", "End time", { max: 20 }),
  body("subjectSchedules.*.maxMarks")
    .notEmpty()
    .withMessage("Subject max marks is required.")
    .isFloat({ min: 0.01 })
    .withMessage("Subject max marks must be greater than zero."),
  body("subjectSchedules.*.passMarks")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Subject pass marks must be zero or greater."),
  stringBodyField("subjectSchedules.*.teacherName", "Teacher name", { max: 120 }),
  stringBodyField("subjectSchedules.*.teacherEmployeeCode", "Teacher employee code", {
    max: 80,
  }),
  stringBodyField("subjectSchedules.*.roomLabel", "Room label", { max: 80 }),
  stringBodyField("subjectSchedules.*.remarks", "Subject remarks", { max: 300 }),
];

export const examScheduleListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("status")
    .optional()
    .isIn(EXAM_SCHEDULE_STATUS_VALUES)
    .withMessage("Exam schedule status is invalid."),
  stringQueryField("academicYear", "Academic year", { max: 80 }),
  stringQueryField("className", "Class name", { max: 80 }),
  stringQueryField("section", "Section", { max: 40 }),
  stringQueryField("examTypeName", "Exam type", { max: 120 }),
  ...paginationValidation,
];

export const examScheduleBodyValidation = [
  stringBodyField("examTypeName", "Exam type", { required: true, max: 120 }),
  stringBodyField("examTypeCode", "Exam type code", { max: 80 }),
  stringBodyField("examName", "Exam name", { required: true, max: 120 }),
  stringBodyField("academicYear", "Academic year", { required: true, max: 80 }),
  stringBodyField("className", "Class name", { required: true, max: 80 }),
  stringBodyField("section", "Section", { required: true, max: 40 }),
  body("startDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Start date must be valid."),
  body("endDate")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("End date must be valid."),
  body("subjectSchedules")
    .isArray({ min: 1 })
    .withMessage("At least one subject schedule is required."),
  ...subjectScheduleValidation,
  stringBodyField("notes", "Notes", { max: 500 }),
  body("status")
    .optional()
    .isIn(EXAM_SCHEDULE_STATUS_VALUES)
    .withMessage("Exam schedule status is invalid."),
];

export const examScheduleIdValidation = [
  param("scheduleId")
    .isMongoId()
    .withMessage("Exam schedule id must be valid."),
];

export const examScheduleStatusValidation = [
  ...examScheduleIdValidation,
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(EXAM_SCHEDULE_STATUS_VALUES)
    .withMessage("Exam schedule status is invalid."),
];

export const marksRegisterBodyValidation = [
  ...examScheduleIdValidation,
  body("entries")
    .isArray({ min: 1 })
    .withMessage("At least one marks entry row is required."),
  body("entries.*.studentId")
    .notEmpty()
    .withMessage("Student id is required.")
    .isMongoId()
    .withMessage("Student id must be valid."),
  body("entries.*.subjectResults")
    .isArray({ min: 1 })
    .withMessage("Each marks entry row must include at least one subject result."),
  stringBodyField("entries.*.subjectResults.*.subjectName", "Subject name", {
    max: 120,
  }),
  stringBodyField("entries.*.subjectResults.*.subjectCode", "Subject code", {
    max: 80,
  }),
  body("entries.*.subjectResults.*.obtainedMarks")
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage("Obtained marks must be zero or greater."),
  body("entries.*.subjectResults.*.attendanceStatus")
    .optional()
    .isIn(EXAM_SUBJECT_ATTENDANCE_VALUES)
    .withMessage("Subject attendance status is invalid."),
  stringBodyField("entries.*.subjectResults.*.grade", "Grade", { max: 40 }),
  stringBodyField("entries.*.subjectResults.*.remarks", "Subject remarks", {
    max: 300,
  }),
  stringBodyField("entries.*.remarks", "Student result remarks", { max: 400 }),
  body("status")
    .optional()
    .isIn(EXAM_RESULT_RECORD_STATUS_VALUES)
    .withMessage("Result record status is invalid."),
];

export const classResultsListValidation = [
  stringQueryField("search", "Search", { max: 120 }),
  query("scheduleId")
    .optional()
    .isMongoId()
    .withMessage("Exam schedule id must be valid."),
  stringQueryField("academicYear", "Academic year", { max: 80 }),
  stringQueryField("className", "Class name", { max: 80 }),
  stringQueryField("section", "Section", { max: 40 }),
  stringQueryField("examName", "Exam name", { max: 120 }),
  query("status")
    .optional()
    .isIn(EXAM_RESULT_RECORD_STATUS_VALUES)
    .withMessage("Result record status is invalid."),
  ...paginationValidation,
];

export const resultIdValidation = [
  param("resultId").isMongoId().withMessage("Exam result id must be valid."),
];

export const resultStudentIdValidation = [
  param("studentId").isMongoId().withMessage("Student id must be valid."),
];
