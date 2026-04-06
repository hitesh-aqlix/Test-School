import asyncHandler from "../utils/asyncHandler.js";
import { body, validationResult } from "express-validator";
import mongoose from "mongoose";

import Section from "../models/Section.js";
import Class from "../models/Class.js";
import AcademicSession from "../models/AcademicSession.js";
import User from "../models/User.js";
import { apiResponse } from "../utils/apiResponse.js";
import ApiError from "../utils/apiError.js";
import { logActivity } from "../utils/auditLogger.js";

// Get all sections
export const getSections = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, classId, sessionId, isActive } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = { schoolId: req.schoolId };
  if (classId) query.classId = classId;
  if (sessionId) query.sessionId = sessionId;
  if (isActive !== undefined) query.isActive = isActive === 'true';

  const [sections, total] = await Promise.all([
    Section.find(query)
      .populate("classId", "name displayName numericValue")
      .populate("sessionId", "name displayName")
      .populate("classTeacherId", "firstName lastName email")
      .sort({ name: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Section.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / parseInt(limit));

  res.status(200).json(
    apiResponse.success("Sections retrieved successfully", {
      sections,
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

// Get sections by class
export const getSectionsByClass = asyncHandler(async (req, res) => {
  const { classId } = req.params;

  const sections = await Section.find({
    schoolId: req.schoolId,
    classId,
    isActive: true,
  })
    .populate("classTeacherId", "firstName lastName email")
    .sort({ name: 1 })
    .lean();

  res.status(200).json(
    apiResponse.success("Sections retrieved successfully", { sections })
  );
});

// Get section by ID
export const getSectionById = asyncHandler(async (req, res) => {
  const { sectionId } = req.params;

  const section = await Section.findOne({
    _id: sectionId,
    schoolId: req.schoolId,
  })
    .populate("classId", "name displayName numericValue")
    .populate("sessionId", "name displayName")
    .populate("classTeacherId", "firstName lastName email")
    .lean();

  if (!section) {
    throw new ApiError(404, "Section not found");
  }

  res.status(200).json(
    apiResponse.success("Section retrieved successfully", { section })
  );
});

// Create section
export const createSection = asyncHandler(async (req, res) => {
  const { classId, sessionId, name, displayName, capacity, classTeacherId, isActive } = req.body;

  // Verify class exists and belongs to school
  const classData = await Class.findOne({
    _id: classId,
    schoolId: req.schoolId,
  });

  if (!classData) {
    throw new ApiError(404, "Class not found");
  }

  // Verify session exists and belongs to school
  const session = await AcademicSession.findOne({
    _id: sessionId,
    schoolId: req.schoolId,
  });

  if (!session) {
    throw new ApiError(404, "Academic session not found");
  }

  // Verify class teacher if provided
  if (classTeacherId) {
    const teacher = await User.findOne({
      _id: classTeacherId,
      schoolId: req.schoolId,
      role: "staff",
      isActive: true,
    });

    if (!teacher) {
      throw new ApiError(404, "Class teacher not found or not active staff");
    }
  }

  const sectionData = await Section.create({
    schoolId: req.schoolId,
    classId,
    sessionId,
    name,
    displayName,
    capacity: capacity || 40,
    classTeacherId: classTeacherId || null,
    isActive: isActive !== undefined ? isActive : true,
  });

  await logActivity({
    userId: req.user._id,
    action: "CREATE_SECTION",
    entityType: "Section",
    entityId: sectionData._id,
    newValues: { classId, sessionId, name, displayName, capacity, classTeacherId },
    req,
  });

  res.status(201).json(
    apiResponse.success("Section created successfully", { section: sectionData })
  );
});

// Update section
export const updateSection = asyncHandler(async (req, res) => {
  const { sectionId } = req.params;
  const updateData = req.body;

  const oldSection = await Section.findOne({
    _id: sectionId,
    schoolId: req.schoolId,
  });

  if (!oldSection) {
    throw new ApiError(404, "Section not found");
  }

  // Verify class teacher if being updated
  if (updateData.classTeacherId) {
    const teacher = await User.findOne({
      _id: updateData.classTeacherId,
      schoolId: req.schoolId,
      role: "staff",
      isActive: true,
    });

    if (!teacher) {
      throw new ApiError(404, "Class teacher not found or not active staff");
    }
  }

  const sectionData = await Section.findByIdAndUpdate(
    sectionId,
    updateData,
    { new: true, runValidators: true }
  )
    .populate("classId", "name displayName numericValue")
    .populate("sessionId", "name displayName")
    .populate("classTeacherId", "firstName lastName email");

  await logActivity({
    userId: req.user._id,
    action: "UPDATE_SECTION",
    entityType: "Section",
    entityId: sectionData._id,
    oldValues: oldSection.toObject(),
    newValues: sectionData.toObject(),
    req,
  });

  res.status(200).json(
    apiResponse.success("Section updated successfully", { section: sectionData })
  );
});

// Delete section
export const deleteSection = asyncHandler(async (req, res) => {
  const { sectionId } = req.params;

  const section = await Section.findOne({
    _id: sectionId,
    schoolId: req.schoolId,
  });

  if (!section) {
    throw new ApiError(404, "Section not found");
  }

  // Check if section has students
  const Student = mongoose.model("Student");
  const studentCount = await Student.countDocuments({
    "academicInfo.sectionId": sectionId,
  });
  if (studentCount > 0) {
    throw new ApiError(400, "Cannot delete section with existing students");
  }

  await Section.findByIdAndDelete(sectionId);

  await logActivity({
    userId: req.user._id,
    action: "DELETE_SECTION",
    entityType: "Section",
    entityId: sectionId,
    oldValues: section.toObject(),
    req,
  });

  res.status(200).json(
    apiResponse.success("Section deleted successfully")
  );
});

// Assign class teacher
export const assignClassTeacher = asyncHandler(async (req, res) => {
  const { sectionId } = req.params;
  const { classTeacherId } = req.body;

  const section = await Section.findOne({
    _id: sectionId,
    schoolId: req.schoolId,
  });

  if (!section) {
    throw new ApiError(404, "Section not found");
  }

  // Verify teacher exists and is active staff
  const teacher = await User.findOne({
    _id: classTeacherId,
    schoolId: req.schoolId,
    role: "staff",
    isActive: true,
  });

  if (!teacher) {
    throw new ApiError(404, "Teacher not found or not active staff");
  }

  const oldSection = section.toObject();

  section.classTeacherId = classTeacherId;
  await section.save();

  await logActivity({
    userId: req.user._id,
    action: "ASSIGN_CLASS_TEACHER",
    entityType: "Section",
    entityId: sectionId,
    oldValues: oldSection,
    newValues: section.toObject(),
    req,
  });

  res.status(200).json(
    apiResponse.success("Class teacher assigned successfully", { section })
  );
});

// Remove class teacher
export const removeClassTeacher = asyncHandler(async (req, res) => {
  const { sectionId } = req.params;

  const section = await Section.findOne({
    _id: sectionId,
    schoolId: req.schoolId,
  });

  if (!section) {
    throw new ApiError(404, "Section not found");
  }

  const oldSection = section.toObject();

  section.classTeacherId = null;
  await section.save();

  await logActivity({
    userId: req.user._id,
    action: "REMOVE_CLASS_TEACHER",
    entityType: "Section",
    entityId: sectionId,
    oldValues: oldSection,
    newValues: section.toObject(),
    req,
  });

  res.status(200).json(
    apiResponse.success("Class teacher removed successfully", { section })
  );
});

// Validation rules
export const createSectionValidation = [
  body("classId")
    .isMongoId()
    .withMessage("Valid class ID required"),
  body("sessionId")
    .isMongoId()
    .withMessage("Valid session ID required"),
  body("name")
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage("Section name must be 1-10 characters"),
  body("displayName")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Display name must be 1-50 characters"),
  body("capacity")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Capacity must be between 1-100"),
  body("classTeacherId")
    .optional()
    .isMongoId()
    .withMessage("Valid class teacher ID required"),
];

export const updateSectionValidation = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage("Section name must be 1-10 characters"),
  body("displayName")
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Display name must be 1-50 characters"),
  body("capacity")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Capacity must be between 1-100"),
  body("classTeacherId")
    .optional()
    .isMongoId()
    .withMessage("Valid class teacher ID required"),
];

export const assignClassTeacherValidation = [
  body("classTeacherId")
    .isMongoId()
    .withMessage("Valid class teacher ID required"),
];