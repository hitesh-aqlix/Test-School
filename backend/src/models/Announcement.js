import mongoose from "mongoose";

import {
  COMMUNICATION_AUDIENCE_SCOPE_VALUES,
  COMMUNICATION_CATEGORY_VALUES,
  COMMUNICATION_PRIORITY_VALUES,
  COMMUNICATION_STATUS_VALUES,
} from "../constants/communication.js";
import { ROLE_VALUES } from "../constants/roles.js";

const audienceSchema = new mongoose.Schema(
  {
    scope: {
      type: String,
      enum: COMMUNICATION_AUDIENCE_SCOPE_VALUES,
      default: "all",
    },
    roles: {
      type: [String],
      enum: ROLE_VALUES,
      default: [],
    },
    studentIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Student",
      default: [],
    },
    staffIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Staff",
      default: [],
    },
  },
  {
    _id: false,
  },
);

const channelSchema = new mongoose.Schema(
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

const announcementSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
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
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: COMMUNICATION_CATEGORY_VALUES,
      default: "announcement",
      index: true,
    },
    priority: {
      type: String,
      enum: COMMUNICATION_PRIORITY_VALUES,
      default: "normal",
      index: true,
    },
    audience: {
      type: audienceSchema,
      default: () => ({}),
    },
    channels: {
      type: channelSchema,
      default: () => ({}),
    },
    showOnDashboard: {
      type: Boolean,
      default: true,
      index: true,
    },
    status: {
      type: String,
      enum: COMMUNICATION_STATUS_VALUES,
      default: "draft",
      index: true,
    },
    publishAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    archivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

announcementSchema.index({
  title: "text",
  summary: "text",
  content: "text",
});

const Announcement = mongoose.model("Announcement", announcementSchema);

export default Announcement;
