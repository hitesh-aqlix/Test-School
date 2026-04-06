import asyncHandler from "../utils/asyncHandler.js";
import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

import AcademicSession from "../models/AcademicSession.js";
import { apiResponse } from "../utils/apiResponse.js";
import ApiError from "../utils/apiError.js";
import { logActivity } from "../utils/auditLogger.js";

// Get all academic sessions
export const getAcademicSessions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, isActive, isCurrent } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = { schoolId: req.schoolId };
  if (status) query.status = status;
  if (isActive !== undefined) query.isActive = isActive === 'true';
  if (isCurrent !== undefined) query.isCurrent = isCurrent === 'true';

  const [sessions, total] = await Promise.all([
    AcademicSession.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    AcademicSession.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / parseInt(limit));

  res.status(200).json(
    apiResponse.success("Academic sessions retrieved successfully", {
      sessions,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        itemsPerPage: parseInt(limit),
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1,
      },
    })
  );
});

// Get academic session by ID
export const getAcademicSessionById = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  const session = await AcademicSession.findOne({
    _id: sessionId,
    schoolId: req.schoolId,
  }).lean();

  if (!session) {
    throw new ApiError(404, "Academic session not found");
  }

  res.status(200).json(
    apiResponse.success("Academic session retrieved successfully", { session })
  );
});

// Create academic session
export const createAcademicSession = asyncHandler(async (req, res) => {
  const { name, displayName, startDate, endDate, isActive, status } = req.body;

  const session = await AcademicSession.create({
    schoolId: req.schoolId,
    name,
    displayName,
    startDate,
    endDate,
    isActive: isActive || false,
    status: status || "upcoming",
  });

  await logActivity({
    userId: req.user._id,
    action: "CREATE_ACADEMIC_SESSION",
    entityType: "AcademicSession",
    entityId: session._id,
    newValues: { name, displayName, startDate, endDate },
    req,
  });

  res.status(201).json(
    apiResponse.success("Academic session created successfully", { session })
  );
});

// Update academic session
export const updateAcademicSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const updateData = req.body;

  const oldSession = await AcademicSession.findOne({
    _id: sessionId,
    schoolId: req.schoolId,
  });

  if (!oldSession) {
    throw new ApiError(404, "Academic session not found");
  }

  const session = await AcademicSession.findByIdAndUpdate(
    sessionId,
    updateData,
    { new: true, runValidators: true }
  );

  await logActivity({
    userId: req.user._id,
    action: "UPDATE_ACADEMIC_SESSION",
    entityType: "AcademicSession",
    entityId: session._id,
    oldValues: oldSession.toObject(),
    newValues: session.toObject(),
    req,
  });

  res.status(200).json(
    apiResponse.success("Academic session updated successfully", { session })
  );
});

// Delete academic session
export const deleteAcademicSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  const session = await AcademicSession.findOne({
    _id: sessionId,
    schoolId: req.schoolId,
  });

  if (!session) {
    throw new ApiError(404, "Academic session not found");
  }

  // Check if session has classes
  const Class = mongoose.model("Class");
  const classCount = await Class.countDocuments({ sessionId });
  if (classCount > 0) {
    throw new ApiError(400, "Cannot delete session with existing classes");
  }

  await AcademicSession.findByIdAndDelete(sessionId);

  await logActivity({
    userId: req.user._id,
    action: "DELETE_ACADEMIC_SESSION",
    entityType: "AcademicSession",
    entityId: sessionId,
    oldValues: session.toObject(),
    req,
  });

  res.status(200).json(
    apiResponse.success("Academic session deleted successfully")
  );
});

// Set current academic session
export const setCurrentAcademicSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  const session = await AcademicSession.findOne({
    _id: sessionId,
    schoolId: req.schoolId,
  });

  if (!session) {
    throw new ApiError(404, "Academic session not found");
  }

  // Set all sessions to not current, then set this one to current
  await AcademicSession.updateMany(
    { schoolId: req.schoolId },
    { isCurrent: false }
  );

  session.isCurrent = true;
  await session.save();

  await logActivity({
    userId: req.user._id,
    action: "SET_CURRENT_ACADEMIC_SESSION",
    entityType: "AcademicSession",
    entityId: session._id,
    newValues: { isCurrent: true },
    req,
  });

  res.status(200).json(
    apiResponse.success("Current academic session updated successfully", { session })
  );
});

// Validation rules
export const createAcademicSessionValidation = [
  body("name")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Session name must be 1-50 characters"),
  body("displayName")
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Display name must be 1-100 characters"),
  body("startDate")
    .isISO8601()
    .withMessage("Valid start date required"),
  body("endDate")
    .isISO8601()
    .withMessage("Valid end date required")
    .custom((endDate, { req }) => {
      if (new Date(endDate) <= new Date(req.body.startDate)) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),
];

export const updateAcademicSessionValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Session name must be 1-50 characters"),
  body("displayName")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Display name must be 1-100 characters"),
  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("Valid start date required"),
  body("endDate")
    .optional()
    .isISO8601()
    .withMessage("Valid end date required")
    .custom((endDate, { req }) => {
      if (req.body.startDate && new Date(endDate) <= new Date(req.body.startDate)) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),
];