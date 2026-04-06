import mongoose from "mongoose";

import {
  DAY_OF_WEEK_VALUES,
  TIMETABLE_STATUS_VALUES,
} from "../constants/timetable.js";

const periodMasterSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    academicYear: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    periodName: {
      type: String,
      required: true,
      trim: true,
    },
    periodCode: {
      type: String,
      default: "",
      trim: true,
    },
    orderIndex: {
      type: Number,
      required: true,
      min: 1,
      max: 30,
    },
    startTime: {
      type: String,
      required: true,
      trim: true,
    },
    endTime: {
      type: String,
      required: true,
      trim: true,
    },
    applicableDays: {
      type: [String],
      enum: DAY_OF_WEEK_VALUES,
      default: DAY_OF_WEEK_VALUES,
    },
    isBreak: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: TIMETABLE_STATUS_VALUES,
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

periodMasterSchema.index(
  {
    schoolId: 1,
    academicYear: 1,
    orderIndex: 1,
  },
  { unique: true },
);
periodMasterSchema.index(
  {
    schoolId: 1,
    academicYear: 1,
    periodCode: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      periodCode: { $type: "string", $ne: "" },
    },
  },
);
periodMasterSchema.index({
  periodName: "text",
  periodCode: "text",
  academicYear: "text",
});

const PeriodMaster =
  mongoose.models.PeriodMaster ??
  mongoose.model("PeriodMaster", periodMasterSchema);

export default PeriodMaster;
