import { Router } from "express";

import {
  addAnnouncement,
  editAnnouncement,
  editAnnouncementStatus,
  getAnnouncement,
  getAnnouncements,
  getCommunicationOverview,
  getCommunicationStaffTargets,
  getCommunicationStudentTargets,
  getMyNotification,
  getMyNotifications,
  readAllMyNotifications,
  readMyNotification,
  removeAnnouncement,
} from "../../controllers/communication.controller.js";
import { ROLES } from "../../constants/roles.js";
import authorize from "../../middlewares/authorize.js";
import validateRequest from "../../middlewares/validateRequest.js";
import {
  announcementBodyValidation,
  announcementIdValidation,
  announcementListValidation,
  announcementStatusValidation,
  communicationTargetOptionValidation,
  notificationIdValidation,
  notificationListValidation,
} from "../../validators/communication.validator.js";

const router = Router();

router.get("/summary", authorize(), getCommunicationOverview);

router.get(
  "/announcements",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  announcementListValidation,
  validateRequest,
  getAnnouncements,
);
router.post(
  "/announcements",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  announcementBodyValidation,
  validateRequest,
  addAnnouncement,
);
router.get(
  "/announcements/:announcementId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  announcementIdValidation,
  validateRequest,
  getAnnouncement,
);
router.put(
  "/announcements/:announcementId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  [...announcementIdValidation, ...announcementBodyValidation],
  validateRequest,
  editAnnouncement,
);
router.patch(
  "/announcements/:announcementId/status",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  announcementStatusValidation,
  validateRequest,
  editAnnouncementStatus,
);
router.delete(
  "/announcements/:announcementId",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  announcementIdValidation,
  validateRequest,
  removeAnnouncement,
);

router.get(
  "/notifications/me",
  authorize(),
  notificationListValidation,
  validateRequest,
  getMyNotifications,
);
router.patch("/notifications/me/read-all", authorize(), readAllMyNotifications);
router.get(
  "/notifications/me/:notificationId",
  authorize(),
  notificationIdValidation,
  validateRequest,
  getMyNotification,
);
router.patch(
  "/notifications/me/:notificationId/read",
  authorize(),
  notificationIdValidation,
  validateRequest,
  readMyNotification,
);

router.get(
  "/options/students",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  communicationTargetOptionValidation,
  validateRequest,
  getCommunicationStudentTargets,
);
router.get(
  "/options/staff",
  authorize({ roles: [ROLES.ADMIN, ROLES.STAFF] }),
  communicationTargetOptionValidation,
  validateRequest,
  getCommunicationStaffTargets,
);

export default router;
