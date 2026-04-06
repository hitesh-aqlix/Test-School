import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createSchoolProfile,
  deactivateSchoolProfile,
  getCurrentSchoolProfile,
  getSchoolProfileById,
  updateSchoolProfile,
  updateSchoolProfileStatus,
} from "../services/schoolProfile.service.js";

export const getCurrentSchoolProfileRecord = asyncHandler(async (req, res) => {
  const schoolProfile = await getCurrentSchoolProfile(req.user);

  sendSuccess(res, {
    message: schoolProfile
      ? "School profile fetched successfully."
      : "School profile has not been configured yet.",
    data: schoolProfile,
  });
});

export const createSchoolProfileRecord = asyncHandler(async (req, res) => {
  const schoolProfile = await createSchoolProfile({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "School profile created successfully.",
    data: schoolProfile,
  });
});

export const getSchoolProfileRecord = asyncHandler(async (req, res) => {
  const schoolProfile = await getSchoolProfileById({
    schoolProfileId: req.params.schoolProfileId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "School profile fetched successfully.",
    data: schoolProfile,
  });
});

export const updateSchoolProfileRecord = asyncHandler(async (req, res) => {
  const schoolProfile = await updateSchoolProfile({
    schoolProfileId: req.params.schoolProfileId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "School profile updated successfully.",
    data: schoolProfile,
  });
});

export const updateSchoolProfileRecordStatus = asyncHandler(
  async (req, res) => {
    const schoolProfile = await updateSchoolProfileStatus({
      schoolProfileId: req.params.schoolProfileId,
      input: req.body,
      user: req.user,
    });

    sendSuccess(res, {
      message: "School profile status updated successfully.",
      data: schoolProfile,
    });
  },
);

export const deactivateSchoolProfileRecord = asyncHandler(async (req, res) => {
  const schoolProfile = await deactivateSchoolProfile({
    schoolProfileId: req.params.schoolProfileId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "School profile deactivated successfully.",
    data: schoolProfile,
  });
});
