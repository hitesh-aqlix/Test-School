import mongoose from "mongoose";

import { TRANSPORT_STATUS_VALUES } from "../constants/transport.js";

const transportDriverSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    alternatePhoneNumber: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    licenseNumber: {
      type: String,
      required: true,
      trim: true,
    },
    licenseExpiry: {
      type: Date,
      default: null,
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: 0,
    },
    address: {
      type: String,
      default: "",
      trim: true,
    },
    emergencyContactName: {
      type: String,
      default: "",
      trim: true,
    },
    emergencyContactPhone: {
      type: String,
      default: "",
      trim: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: TRANSPORT_STATUS_VALUES,
      default: "active",
      index: true,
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
    deactivatedAt: {
      type: Date,
      default: null,
    },
    deactivatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

transportDriverSchema.index(
  { schoolId: 1, licenseNumber: 1 },
  { unique: true },
);
transportDriverSchema.index({
  fullName: "text",
  phoneNumber: "text",
  licenseNumber: "text",
  email: "text",
});

const TransportDriver = mongoose.model("TransportDriver", transportDriverSchema);

export default TransportDriver;
