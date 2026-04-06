import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createStaffMember,
  deactivateStaffMember,
  getStaffMemberById,
  getStaffSelfProfile,
  listStaffMembers,
  updateStaffMember,
  updateStaffMemberStatus,
} from "../services/staff.service.js";

export const getStaff = asyncHandler(async (req, res) => {
  const result = await listStaffMembers({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff fetched successfully.",
    data: result.staff,
    meta: result.meta,
  });
});

export const createStaffRecord = asyncHandler(async (req, res) => {
  const staff = await createStaffMember({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Staff member created successfully.",
    data: staff,
  });
});

export const getStaffRecord = asyncHandler(async (req, res) => {
  const staff = await getStaffMemberById({
    staffId: req.params.staffId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff profile fetched successfully.",
    data: staff,
  });
});

export const getMyStaffRecord = asyncHandler(async (req, res) => {
  const staff = await getStaffSelfProfile(req.user);

  sendSuccess(res, {
    message: "Staff profile fetched successfully.",
    data: staff,
  });
});

export const updateStaffRecord = asyncHandler(async (req, res) => {
  const staff = await updateStaffMember({
    staffId: req.params.staffId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff profile updated successfully.",
    data: staff,
  });
});

export const updateStaffRecordStatus = asyncHandler(async (req, res) => {
  const staff = await updateStaffMemberStatus({
    staffId: req.params.staffId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff status updated successfully.",
    data: staff,
  });
});

export const deactivateStaffRecord = asyncHandler(async (req, res) => {
  const staff = await deactivateStaffMember({
    staffId: req.params.staffId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff member deactivated successfully.",
    data: staff,
  });
});
