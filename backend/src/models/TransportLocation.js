import mongoose from "mongoose";

import { TRANSPORT_STATUS_VALUES } from "../constants/transport.js";

const transportLocationSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    locationName: {
      type: String,
      required: true,
      trim: true,
    },
    locationCode: {
      type: String,
      default: "",
      trim: true,
    },
    pickupPoint: {
      type: String,
      default: "",
      trim: true,
    },
    landmark: {
      type: String,
      default: "",
      trim: true,
    },
    area: {
      type: String,
      default: "",
      trim: true,
    },
    city: {
      type: String,
      default: "",
      trim: true,
    },
    state: {
      type: String,
      default: "",
      trim: true,
    },
    country: {
      type: String,
      default: "",
      trim: true,
    },
    pincode: {
      type: String,
      default: "",
      trim: true,
    },
    distanceKm: {
      type: Number,
      default: 0,
      min: 0,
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

transportLocationSchema.index(
  { schoolId: 1, locationName: 1, pickupPoint: 1 },
  { unique: true },
);
transportLocationSchema.index({
  locationName: "text",
  locationCode: "text",
  pickupPoint: "text",
  landmark: "text",
  area: "text",
  city: "text",
});

const TransportLocation = mongoose.model(
  "TransportLocation",
  transportLocationSchema,
);

export default TransportLocation;
