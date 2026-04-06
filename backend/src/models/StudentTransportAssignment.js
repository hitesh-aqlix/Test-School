import mongoose from "mongoose";

import { TRANSPORT_ASSIGNMENT_STATUS_VALUES } from "../constants/transport.js";

const studentTransportAssignmentSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TransportRoute",
      required: true,
      index: true,
    },
    pickupLocationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TransportLocation",
      default: null,
    },
    pickupLocationName: {
      type: String,
      default: "",
      trim: true,
    },
    dropLocationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TransportLocation",
      default: null,
    },
    dropLocationName: {
      type: String,
      default: "",
      trim: true,
    },
    academicYear: {
      type: String,
      default: "",
      trim: true,
    },
    assignedOn: {
      type: Date,
      default: Date.now,
    },
    effectiveFrom: {
      type: Date,
      default: null,
    },
    effectiveTo: {
      type: Date,
      default: null,
    },
    studentSnapshot: {
      fullName: {
        type: String,
        required: true,
        trim: true,
      },
      admissionNumber: {
        type: String,
        default: "",
        trim: true,
      },
      rollNumber: {
        type: String,
        default: "",
        trim: true,
      },
      className: {
        type: String,
        default: "",
        trim: true,
      },
      section: {
        type: String,
        default: "",
        trim: true,
      },
    },
    routeSnapshot: {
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
      startLocationName: {
        type: String,
        default: "",
        trim: true,
      },
      endLocationName: {
        type: String,
        default: "",
        trim: true,
      },
    },
    vehicleSnapshot: {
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
    },
    driverSnapshot: {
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
    },
    transportFee: {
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
        default: "monthly",
        trim: true,
      },
      linkedFeeReference: {
        type: String,
        default: "",
        trim: true,
      },
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: TRANSPORT_ASSIGNMENT_STATUS_VALUES,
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

studentTransportAssignmentSchema.index(
  { schoolId: 1, studentId: 1, academicYear: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: "active" } },
);
studentTransportAssignmentSchema.index({
  "studentSnapshot.fullName": "text",
  "studentSnapshot.admissionNumber": "text",
  "routeSnapshot.routeName": "text",
  "routeSnapshot.routeCode": "text",
});

const StudentTransportAssignment = mongoose.model(
  "StudentTransportAssignment",
  studentTransportAssignmentSchema,
);

export default StudentTransportAssignment;
