import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createAnnouncement,
  deactivateAnnouncement,
  getAnnouncementById,
  getCommunicationSummary,
  getMyNotificationById,
  listAnnouncements,
  listCommunicationStaffOptions,
  listCommunicationStudentOptions,
  listMyNotifications,
  markAllMyNotificationsAsRead,
  markMyNotificationAsRead,
  updateAnnouncement,
  updateAnnouncementStatus,
} from "../services/communication.service.js";

const sendCollection = (res, message, result) =>
  sendSuccess(res, {
    message,
    data: result.records,
    meta: result.meta,
  });

export const getCommunicationOverview = asyncHandler(async (req, res) => {
  const summary = await getCommunicationSummary({
    user: req.user,
  });

  sendSuccess(res, {
    message: "Communication summary fetched successfully.",
    data: summary,
  });
});

export const getAnnouncements = asyncHandler(async (req, res) => {
  const result = await listAnnouncements({
    query: req.query,
    user: req.user,
  });

  sendCollection(res, "Announcements fetched successfully.", result);
});

export const getAnnouncement = asyncHandler(async (req, res) => {
  const record = await getAnnouncementById({
    announcementId: req.params.announcementId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Announcement fetched successfully.",
    data: record,
  });
});

export const addAnnouncement = asyncHandler(async (req, res) => {
  const record = await createAnnouncement({
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: "Announcement created successfully.",
    data: record,
  });
});

export const editAnnouncement = asyncHandler(async (req, res) => {
  const record = await updateAnnouncement({
    announcementId: req.params.announcementId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Announcement updated successfully.",
    data: record,
  });
});

export const editAnnouncementStatus = asyncHandler(async (req, res) => {
  const record = await updateAnnouncementStatus({
    announcementId: req.params.announcementId,
    input: req.body,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Announcement status updated successfully.",
    data: record,
  });
});

export const removeAnnouncement = asyncHandler(async (req, res) => {
  const record = await deactivateAnnouncement({
    announcementId: req.params.announcementId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Announcement archived successfully.",
    data: record,
  });
});

export const getMyNotifications = asyncHandler(async (req, res) => {
  const result = await listMyNotifications({
    query: req.query,
    user: req.user,
  });

  sendCollection(res, "Notifications fetched successfully.", result);
});

export const getMyNotification = asyncHandler(async (req, res) => {
  const record = await getMyNotificationById({
    notificationId: req.params.notificationId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Notification fetched successfully.",
    data: record,
  });
});

export const readMyNotification = asyncHandler(async (req, res) => {
  const record = await markMyNotificationAsRead({
    notificationId: req.params.notificationId,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Notification marked as read.",
    data: record,
  });
});

export const readAllMyNotifications = asyncHandler(async (req, res) => {
  const result = await markAllMyNotificationsAsRead(req.user);

  sendSuccess(res, {
    message: "All notifications marked as read.",
    data: result,
  });
});

export const getCommunicationStudentTargets = asyncHandler(async (req, res) => {
  const records = await listCommunicationStudentOptions({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Student target options fetched successfully.",
    data: records,
  });
});

export const getCommunicationStaffTargets = asyncHandler(async (req, res) => {
  const records = await listCommunicationStaffOptions({
    query: req.query,
    user: req.user,
  });

  sendSuccess(res, {
    message: "Staff target options fetched successfully.",
    data: records,
  });
});
