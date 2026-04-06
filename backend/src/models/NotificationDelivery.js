import mongoose from "mongoose";

import {
  COMMUNICATION_CATEGORY_VALUES,
  COMMUNICATION_PRIORITY_VALUES,
  NOTIFICATION_DELIVERY_STATUS_VALUES,
} from "../constants/communication.js";
import { ROLE_VALUES } from "../constants/roles.js";

const notificationSnapshotSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      default: "",
      trim: true,
    },
    content: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      enum: COMMUNICATION_CATEGORY_VALUES,
      default: "announcement",
    },
    priority: {
      type: String,
      enum: COMMUNICATION_PRIORITY_VALUES,
      default: "normal",
    },
    showOnDashboard: {
      type: Boolean,
      default: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    _id: false,
  },
);

const channelSnapshotSchema = new mongoose.Schema(
  {
    inApp: {
      type: Boolean,
      default: true,
    },
    email: {
      type: Boolean,
      default: false,
    },
    sms: {
      type: Boolean,
      default: false,
    },
    whatsapp: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: false,
  },
);

const notificationDeliverySchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    announcementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Announcement",
      required: true,
      index: true,
    },
    recipientUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    recipientRole: {
      type: String,
      enum: ROLE_VALUES,
      required: true,
      index: true,
    },
    recipientStudentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },
    recipientStaffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Staff",
      default: null,
    },
    notificationSnapshot: {
      type: notificationSnapshotSchema,
      required: true,
    },
    channelSnapshot: {
      type: channelSnapshotSchema,
      default: () => ({}),
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
    deliveredAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: NOTIFICATION_DELIVERY_STATUS_VALUES,
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

notificationDeliverySchema.index(
  { schoolId: 1, announcementId: 1, recipientUserId: 1 },
  { unique: true },
);
notificationDeliverySchema.index({
  "notificationSnapshot.title": "text",
  "notificationSnapshot.summary": "text",
});

const NotificationDelivery = mongoose.model(
  "NotificationDelivery",
  notificationDeliverySchema,
);

export default NotificationDelivery;
