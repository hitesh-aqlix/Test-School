import asyncHandler from "express-async-handler";
import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";

import AppSettings from "../models/AppSettings.js";
import AuditLog from "../models/AuditLog.js";
import User from "../models/User.js";
import { sendSuccess } from "../utils/apiResponse.js";
import ApiError from "../utils/apiError.js";
import { logActivity } from "../utils/auditLogger.js";

// Get app settings
export const getAppSettings = asyncHandler(async (req, res) => {
  const { schoolId } = req.user;

  let settings = await AppSettings.findOne({ schoolId });

  if (!settings) {
    // Create default settings if none exist
    settings = await AppSettings.create({
      schoolId,
      currentAcademicYearId: null,
      timezone: "UTC",
      dateFormat: "DD/MM/YYYY",
      currency: "INR",
      language: "en",
      theme: "light",
      notifications: {
        emailEnabled: true,
        smsEnabled: false,
        pushEnabled: true,
      },
      security: {
        passwordMinLength: 8,
        sessionTimeout: 480,
        maxLoginAttempts: 5,
      },
      features: {
        attendanceAutoMark: false,
        feeAutoCalculation: true,
        examResultAutoPublish: false,
      },
    });
  }

  res.status(200).json(
    sendSuccess(res, {
      message: "App settings retrieved successfully",
      data: { settings },
    })
  );
});

// Update app settings
export const updateAppSettings = asyncHandler(async (req, res) => {
  const { schoolId, _id: userId } = req.user;
  const updateData = req.body;

  const oldSettings = await AppSettings.findOne({ schoolId });

  const settings = await AppSettings.findOneAndUpdate(
    { schoolId },
    { $set: updateData },
    { new: true, upsert: true, runValidators: true }
  );

  // Log the activity
  await logActivity({
    userId,
    action: "UPDATE_APP_SETTINGS",
    entityType: "AppSettings",
    entityId: settings._id,
    oldValues: oldSettings?.toObject() || null,
    newValues: settings.toObject(),
    metadata: { updatedFields: Object.keys(updateData) },
    req,
  });

  res.status(200).json(
    sendSuccess(res, {
      message: "App settings updated successfully",
      data: { settings },
    })
  );
});

// Get current academic year
export const getCurrentAcademicYear = asyncHandler(async (req, res) => {
  const { schoolId } = req.user;

  const settings = await AppSettings.findOne({ schoolId }).populate(
    "currentAcademicYearId",
    "name metadata.startDate metadata.endDate"
  );

  const currentAcademicYear = settings?.currentAcademicYearId || null;

  res.status(200).json(
    sendSuccess(res, {
      message: "Current academic year retrieved successfully",
      data: {
        currentAcademicYear,
      },
    })
  );
});

// Set current academic year
export const setCurrentAcademicYear = asyncHandler(async (req, res) => {
  const { schoolId, _id: userId } = req.user;
  const { academicYearId } = req.body;

  const oldSettings = await AppSettings.findOne({ schoolId });

  const settings = await AppSettings.findOneAndUpdate(
    { schoolId },
    { $set: { currentAcademicYearId: academicYearId } },
    { new: true, upsert: true, runValidators: true }
  ).populate("currentAcademicYearId", "name metadata.startDate metadata.endDate");

  // Log the activity
  await logActivity({
    userId,
    action: "SET_CURRENT_ACADEMIC_YEAR",
    entityType: "AppSettings",
    entityId: settings._id,
    oldValues: { currentAcademicYearId: oldSettings?.currentAcademicYearId },
    newValues: { currentAcademicYearId: settings.currentAcademicYearId },
    metadata: { academicYearId },
    req,
  });

  res.status(200).json(
    sendSuccess(res, {
      message: "Current academic year updated successfully",
      data: {
        currentAcademicYear: settings.currentAcademicYearId,
      },
    })
  );
});

// Get user profile
export const getProfile = asyncHandler(async (req, res) => {
  const { _id: userId } = req.user;

  const user = await User.findById(userId).select(
    "email role status profile lastLoginAt passwordChangedAt createdAt updatedAt"
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  sendSuccess(res, {
    message: "Profile retrieved successfully",
    data: { profile: user },
  });
});

// Update user profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { _id: userId } = req.user;
  const updateData = req.body;

  const oldUser = await User.findById(userId).select("profile");

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { "profile.$": updateData } },
    { new: true, runValidators: true }
  ).select("email role status profile lastLoginAt passwordChangedAt createdAt updatedAt");

  // Log the activity
  await logActivity({
    userId,
    action: "UPDATE_PROFILE",
    entityType: "User",
    entityId: userId,
    oldValues: { profile: oldUser?.profile },
    newValues: { profile: user.profile },
    metadata: { updatedFields: Object.keys(updateData) },
    req,
  });

  sendSuccess(res, {
    message: "Profile updated successfully",
    data: { profile: user },
  });
});

// Change password
export const changePassword = asyncHandler(async (req, res) => {
  const { _id: userId } = req.user;
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(userId).select("+passwordHash");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Verify current password
  const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isCurrentPasswordValid) {
    throw new ApiError(400, "Current password is incorrect");
  }

  // Hash new password
  const saltRounds = 12;
  const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

  // Update password
  await User.findByIdAndUpdate(userId, {
    $set: {
      passwordHash: newPasswordHash,
      passwordChangedAt: new Date(),
    },
  });

  // Log the activity
  await logActivity({
    userId,
    action: "CHANGE_PASSWORD",
    entityType: "User",
    entityId: userId,
    oldValues: null,
    newValues: null,
    metadata: { passwordChanged: true },
    req,
  });

  sendSuccess(res, {
    message: "Password changed successfully",
  });
});

// Get audit logs
export const getAuditLogs = asyncHandler(async (req, res) => {
  const { schoolId } = req.user;
  const {
    page = 1,
    limit = 50,
    userId,
    action,
    entityType,
    entityId,
    startDate,
    endDate,
    sortBy = "timestamp",
    sortOrder = "desc",
  } = req.query;

  const query = { schoolId };

  if (userId) query.userId = userId;
  if (action) query.action = action;
  if (entityType) query.entityType = entityType;
  if (entityId) query.entityId = entityId;

  if (startDate || endDate) {
    query.timestamp = {};
    if (startDate) query.timestamp.$gte = new Date(startDate);
    if (endDate) query.timestamp.$lte = new Date(endDate);
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === "desc" ? -1 : 1;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [logs, total] = await Promise.all([
    AuditLog.find(query)
      .populate("userId", "profile.firstName profile.lastName email role")
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    AuditLog.countDocuments(query),
  ]);

  const totalPages = Math.ceil(total / parseInt(limit));

  sendSuccess(res, {
    message: "Audit logs retrieved successfully",
    data: {
      logs,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems: total,
        itemsPerPage: parseInt(limit),
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1,
      },
    },
  });
});