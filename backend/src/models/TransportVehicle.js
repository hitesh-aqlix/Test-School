import mongoose from "mongoose";

import {
  TRANSPORT_STATUS_VALUES,
  TRANSPORT_VEHICLE_TYPE_VALUES,
} from "../constants/transport.js";

const transportVehicleSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    vehicleName: {
      type: String,
      required: true,
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: true,
      trim: true,
    },
    vehicleType: {
      type: String,
      enum: TRANSPORT_VEHICLE_TYPE_VALUES,
      default: "bus",
    },
    capacity: {
      type: Number,
      default: 0,
      min: 0,
    },
    model: {
      type: String,
      default: "",
      trim: true,
    },
    color: {
      type: String,
      default: "",
      trim: true,
    },
    gpsEnabled: {
      type: Boolean,
      default: false,
    },
    attendantName: {
      type: String,
      default: "",
      trim: true,
    },
    attendantPhone: {
      type: String,
      default: "",
      trim: true,
    },
    insuranceExpiry: {
      type: Date,
      default: null,
    },
    permitExpiry: {
      type: Date,
      default: null,
    },
    fitnessExpiry: {
      type: Date,
      default: null,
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

transportVehicleSchema.index(
  { schoolId: 1, registrationNumber: 1 },
  { unique: true },
);
transportVehicleSchema.index({
  vehicleName: "text",
  registrationNumber: "text",
  model: "text",
  attendantName: "text",
});

const TransportVehicle = mongoose.model(
  "TransportVehicle",
  transportVehicleSchema,
);

export default TransportVehicle;
