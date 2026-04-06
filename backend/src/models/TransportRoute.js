import mongoose from "mongoose";

import {
  TRANSPORT_FEE_BILLING_CYCLE_VALUES,
  TRANSPORT_STATUS_VALUES,
} from "../constants/transport.js";

const routeStopSchema = new mongoose.Schema(
  {
    locationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TransportLocation",
      default: null,
    },
    locationName: {
      type: String,
      required: true,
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
    pickupTime: {
      type: String,
      default: "",
      trim: true,
    },
    dropTime: {
      type: String,
      default: "",
      trim: true,
    },
    stopFeeAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    order: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: true,
  },
);

const transportFeeSchema = new mongoose.Schema(
  {
    feeTypeName: {
      type: String,
      default: "",
      trim: true,
    },
    feeTypeCode: {
      type: String,
      default: "",
      trim: true,
    },
    amount: {
      type: Number,
      default: 0,
      min: 0,
    },
    billingCycle: {
      type: String,
      enum: TRANSPORT_FEE_BILLING_CYCLE_VALUES,
      default: "monthly",
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const transportRouteSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    routeName: {
      type: String,
      required: true,
      trim: true,
    },
    routeCode: {
      type: String,
      default: "",
      trim: true,
    },
    academicYear: {
      type: String,
      default: "",
      trim: true,
    },
    startLocationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TransportLocation",
      default: null,
    },
    startLocationName: {
      type: String,
      default: "",
      trim: true,
    },
    endLocationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TransportLocation",
      default: null,
    },
    endLocationName: {
      type: String,
      default: "",
      trim: true,
    },
    assignedVehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TransportVehicle",
      default: null,
    },
    assignedVehicleSnapshot: {
      vehicleName: {
        type: String,
        default: "",
        trim: true,
      },
      registrationNumber: {
        type: String,
        default: "",
        trim: true,
      },
      capacity: {
        type: Number,
        default: 0,
      },
    },
    assignedDriverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TransportDriver",
      default: null,
    },
    assignedDriverSnapshot: {
      fullName: {
        type: String,
        default: "",
        trim: true,
      },
      phoneNumber: {
        type: String,
        default: "",
        trim: true,
      },
      licenseNumber: {
        type: String,
        default: "",
        trim: true,
      },
    },
    stops: {
      type: [routeStopSchema],
      default: [],
    },
    distanceKm: {
      type: Number,
      default: 0,
      min: 0,
    },
    estimatedDurationMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
    transportFee: {
      type: transportFeeSchema,
      default: () => ({}),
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

transportRouteSchema.index(
  { schoolId: 1, routeName: 1, academicYear: 1 },
  { unique: true },
);
transportRouteSchema.index({
  routeName: "text",
  routeCode: "text",
  startLocationName: "text",
  endLocationName: "text",
  "stops.locationName": "text",
});

const TransportRoute = mongoose.model("TransportRoute", transportRouteSchema);

export default TransportRoute;
