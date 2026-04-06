import { body, param, query } from "express-validator";

import {
  DAY_OF_WEEK_VALUES,
  TIMETABLE_STATUS_VALUES,
} from "../constants/timetable.js";

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const validateWeeklySlots = body("weeklySlots")
  .optional()
  .isArray({ min: 1 })
  .withMessage("Weekly slots must be a non-empty array.")
  .custom((slots) => {
    slots.forEach((slot, index) => {
      if (!slot || typeof slot !== "object" || Array.isArray(slot)) {
        throw new Error(`Weekly slot ${index + 1} is invalid.`);
      }

      if (!DAY_OF_WEEK_VALUES.includes(slot.dayOfWeek)) {
        throw new Error(`Weekly slot ${index + 1} requires a valid day.`);
      }

      if (
        slot.startTime !== undefined &&
        !TIME_PATTERN.test(`${slot.startTime}`.trim())
      ) {
        throw new Error(`Weekly slot ${index + 1} start time is invalid.`);
      }

      if (
        slot.endTime !== undefined &&
        !TIME_PATTERN.test(`${slot.endTime}`.trim())
      ) {
        throw new Error(`Weekly slot ${index + 1} end time is invalid.`);
      }

      if (
        slot.periodOrder !== undefined &&
        (!Number.isInteger(Number(slot.periodOrder)) ||
          Number(slot.periodOrder) < 1 ||
          Number(slot.periodOrder) > 30)
      ) {
        throw new Error(`Weekly slot ${index + 1} requires a valid period order.`);
      }
    });

    return true;
  });

export const periodIdValidation = [
  param("periodId").isMongoId().withMessage("Period id must be valid."),
];

export const timetableIdValidation = [
  param("timetableId").isMongoId().withMessage("Timetable id must be valid."),
];

export const listPeriodMastersValidation = [
  query("search").optional().isString().withMessage("Search must be a string."),
  query("status")
    .optional()
    .isIn(["all", ...TIMETABLE_STATUS_VALUES])
    .withMessage("Status filter is invalid."),
  query("academicYear")
    .optional()
    .isString()
    .withMessage("Academic year filter must be a string."),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const createPeriodMasterValidation = [
  body("academicYear")
    .trim()
    .notEmpty()
    .withMessage("Academic year is required."),
  body("periodName")
    .trim()
    .notEmpty()
    .withMessage("Period name is required."),
  body("periodCode")
    .optional()
    .isString()
    .withMessage("Period code must be a string."),
  body("orderIndex")
    .notEmpty()
    .withMessage("Period order is required.")
    .isInt({ min: 1, max: 30 })
    .withMessage("Period order must be between 1 and 30."),
  body("startTime")
    .trim()
    .matches(TIME_PATTERN)
    .withMessage("Start time must be in HH:mm format."),
  body("endTime")
    .trim()
    .matches(TIME_PATTERN)
    .withMessage("End time must be in HH:mm format."),
  body("applicableDays")
    .optional()
    .isArray()
    .withMessage("Applicable days must be an array."),
  body("applicableDays.*")
    .optional()
    .isIn(DAY_OF_WEEK_VALUES)
    .withMessage("Applicable day is invalid."),
  body("isBreak")
    .optional()
    .isBoolean()
    .withMessage("Break flag must be true or false."),
  body("status")
    .optional()
    .isIn(TIMETABLE_STATUS_VALUES)
    .withMessage("Status is invalid."),
];

export const updatePeriodMasterValidation = [
  ...periodIdValidation,
  body("academicYear")
    .optional()
    .isString()
    .withMessage("Academic year must be a string."),
  body("periodName")
    .optional()
    .isString()
    .withMessage("Period name must be a string."),
  body("periodCode")
    .optional()
    .isString()
    .withMessage("Period code must be a string."),
  body("orderIndex")
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage("Period order must be between 1 and 30."),
  body("startTime")
    .optional()
    .matches(TIME_PATTERN)
    .withMessage("Start time must be in HH:mm format."),
  body("endTime")
    .optional()
    .matches(TIME_PATTERN)
    .withMessage("End time must be in HH:mm format."),
  body("applicableDays")
    .optional()
    .isArray()
    .withMessage("Applicable days must be an array."),
  body("applicableDays.*")
    .optional()
    .isIn(DAY_OF_WEEK_VALUES)
    .withMessage("Applicable day is invalid."),
  body("isBreak")
    .optional()
    .isBoolean()
    .withMessage("Break flag must be true or false."),
  body("status")
    .optional()
    .isIn(TIMETABLE_STATUS_VALUES)
    .withMessage("Status is invalid."),
];

export const updateTimetableRecordStatusValidation = [
  body("status")
    .notEmpty()
    .withMessage("Status is required.")
    .isIn(TIMETABLE_STATUS_VALUES)
    .withMessage("Status is invalid."),
];

export const listClassTimetablesValidation = [
  query("search").optional().isString().withMessage("Search must be a string."),
  query("status")
    .optional()
    .isIn(["all", ...TIMETABLE_STATUS_VALUES])
    .withMessage("Status filter is invalid."),
  query("academicYear")
    .optional()
    .isString()
    .withMessage("Academic year filter must be a string."),
  query("className")
    .optional()
    .isString()
    .withMessage("Class filter must be a string."),
  query("section")
    .optional()
    .isString()
    .withMessage("Section filter must be a string."),
  query("teacherName")
    .optional()
    .isString()
    .withMessage("Teacher filter must be a string."),
  query("teacherEmployeeCode")
    .optional()
    .isString()
    .withMessage("Teacher employee code filter must be a string."),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1."),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50."),
];

export const createClassTimetableValidation = [
  body("academicYear")
    .trim()
    .notEmpty()
    .withMessage("Academic year is required."),
  body("className")
    .trim()
    .notEmpty()
    .withMessage("Class name is required."),
  body("section")
    .trim()
    .notEmpty()
    .withMessage("Section is required."),
  body("effectiveFrom")
    .notEmpty()
    .withMessage("Effective from date is required.")
    .isISO8601()
    .withMessage("Effective from date must be valid."),
  body("effectiveTo")
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage("Effective to date must be valid."),
  body("roomLabel")
    .optional()
    .isString()
    .withMessage("Room label must be a string."),
  body("notes").optional().isString().withMessage("Notes must be a string."),
  body("status")
    .optional()
    .isIn(TIMETABLE_STATUS_VALUES)
    .withMessage("Status is invalid."),
  validateWeeklySlots,
];

export const updateClassTimetableValidation = [
  ...timetableIdValidation,
  body("academicYear")
    .optional()
    .isString()
    .withMessage("Academic year must be a string."),
  body("className")
    .optional()
    .isString()
    .withMessage("Class name must be a string."),
  body("section")
    .optional()
    .isString()
    .withMessage("Section must be a string."),
  body("effectiveFrom")
    .optional()
    .isISO8601()
    .withMessage("Effective from date must be valid."),
  body("effectiveTo")
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage("Effective to date must be valid."),
  body("roomLabel")
    .optional()
    .isString()
    .withMessage("Room label must be a string."),
  body("notes").optional().isString().withMessage("Notes must be a string."),
  body("status")
    .optional()
    .isIn(TIMETABLE_STATUS_VALUES)
    .withMessage("Status is invalid."),
  validateWeeklySlots,
];

export const teacherTimetableViewValidation = [
  query("status")
    .optional()
    .isIn(["all", ...TIMETABLE_STATUS_VALUES])
    .withMessage("Status filter is invalid."),
  query("academicYear")
    .optional()
    .isString()
    .withMessage("Academic year filter must be a string."),
  query("className")
    .optional()
    .isString()
    .withMessage("Class filter must be a string."),
  query("section")
    .optional()
    .isString()
    .withMessage("Section filter must be a string."),
  query("teacherName")
    .optional()
    .isString()
    .withMessage("Teacher filter must be a string."),
  query("teacherEmployeeCode")
    .optional()
    .isString()
    .withMessage("Teacher employee code filter must be a string."),
  query("dayOfWeek")
    .optional()
    .isIn(DAY_OF_WEEK_VALUES)
    .withMessage("Day filter is invalid."),
];
