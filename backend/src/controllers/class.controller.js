import asyncHandler from "../utils/asyncHandler.js";
import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

import Class from "../models/Class.js";
import AcademicSession from "../models/AcademicSession.js";
import { apiResponse } from "../utils/apiResponse.js";
import ApiError from "../utils/apiError.js";
import { logActivity } from "../utils/auditLogger.js";

// Get all classes
export const getClasses = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sessionId, isActive } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = { schoolId: req.schoolId };
  if (sessionId) query.sessionId = sessionId;
  if (isActive !== undefined) query.isActive = isActive === 'true';

  const [classes, total] = await Promise.all([
    Class.find(query)
      .populate("sessionId", "name displayName")
      .sort({ numericValue: 1, name: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Class.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / parseInt(limit));

  res.status(200).json(
    apiResponse.success("Classes retrieved successfully", {
      classes,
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

// Get classes by session
export const getClassesBySession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  const classes = await Class.find({
    schoolId: req.schoolId,
    sessionId,
    isActive: true,
  })
    .sort({ numericValue: 1, name: 1 })
    .lean();

  res.status(200).json(
    apiResponse.success("Classes retrieved successfully", { classes })
  );
});

// Get class by ID
export const getClassById = asyncHandler(async (req, res) => {
  const { classId } = req.params;

  const classData = await Class.findOne({
    _id: classId,
    schoolId: req.schoolId,
  })
    .populate("sessionId", "name displayName")
    .lean();

  if (!classData) {
    throw new ApiError(404, "Class not found");
  }

  res.status(200).json(
    apiResponse.success("Class retrieved successfully", { class: classData })
  );
});

// Create class
export const createClass = asyncHandler(async (req, res) => {
  const { sessionId, name, displayName, numericValue, stream, isActive } = req.body;

  // Verify session exists and belongs to school
  const session = await AcademicSession.findOne({
    _id: sessionId,
    schoolId: req.schoolId,
  });

  if (!session) {
    throw new ApiError(404, "Academic session not found");
  }

  const classData = await Class.create({
    schoolId: req.schoolId,
    sessionId,
    name,
    displayName,
    numericValue,
    stream: stream || "",
    isActive: isActive !== undefined ? isActive : true,
  });

  await logActivity({
    userId: req.user._id,
    action: "CREATE_CLASS",
    entityType: "Class",
    entityId: classData._id,
    newValues: { sessionId, name, displayName, numericValue },
    req,
  });

  res.status(201).json(
    apiResponse.success("Class created successfully", { class: classData })
  );
});

// Update class
export const updateClass = asyncHandler(async (req, res) => {
  const { classId } = req.params;
  const updateData = req.body;

  const oldClass = await Class.findOne({
    _id: classId,
    schoolId: req.schoolId,
  });

  if (!oldClass) {
    throw new ApiError(404, "Class not found");
  }

  const classData = await Class.findByIdAndUpdate(
    classId,
    updateData,
    { new: true, runValidators: true }
  ).populate("sessionId", "name displayName");

  await logActivity({
    userId: req.user._id,
    action: "UPDATE_CLASS",
    entityType: "Class",
    entityId: classData._id,
    oldValues: oldClass.toObject(),
    newValues: classData.toObject(),
    req,
  });

  res.status(200).json(
    apiResponse.success("Class updated successfully", { class: classData })
  );
});

// Delete class
export const deleteClass = asyncHandler(async (req, res) => {
  const { classId } = req.params;

  const classData = await Class.findOne({
    _id: classId,
    schoolId: req.schoolId,
  });

  if (!classData) {
    throw new ApiError(404, "Class not found");
  }

  // Check if class has sections
  const Section = mongoose.model("Section");
  const sectionCount = await Section.countDocuments({ classId });
  if (sectionCount > 0) {
    throw new ApiError(400, "Cannot delete class with existing sections");
  }

  await Class.findByIdAndDelete(classId);

  await logActivity({
    userId: req.user._id,
    action: "DELETE_CLASS",
    entityType: "Class",
    entityId: classId,
    oldValues: classData.toObject(),
    req,
  });

  res.status(200).json(
    apiResponse.success("Class deleted successfully")
  );
});

// Validation rules
export const createClassValidation = [
  body("sessionId")
    .isMongoId()
    .withMessage("Valid session ID required"),
  body("name")
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage("Class name must be 1-20 characters"),
  body("displayName")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Display name must be 1-50 characters"),
  body("numericValue")
    .isInt({ min: 1, max: 12 })
    .withMessage("Numeric value must be between 1-12"),
];

export const updateClassValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage("Class name must be 1-20 characters"),
  body("displayName")
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Display name must be 1-50 characters"),
  body("numericValue")
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage("Numeric value must be between 1-12"),
];