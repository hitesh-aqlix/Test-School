import mongoose from "mongoose";

import {
  DAY_OF_WEEK_VALUES,
  TIMETABLE_STATUS_VALUES,
} from "../constants/timetable.js";

const weeklySlotSchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: String,
      enum: DAY_OF_WEEK_VALUES,
      required: true,
    },
    periodMaster: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PeriodMaster",
      default: null,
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
    periodOrder: {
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
    subjectName: {
      type: String,
      default: "",
      trim: true,
    },
    subjectCode: {
      type: String,
      default: "",
      trim: true,
    },
    teacherName: {
      type: String,
      default: "",
      trim: true,
    },
    teacherEmployeeCode: {
      type: String,
      default: "",
      trim: true,
    },
    roomLabel: {
      type: String,
      default: "",
      trim: true,
    },
    isBreak: {
      type: Boolean,
      default: false,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: true,
  },
);

const classTimetableSchema = new mongoose.Schema(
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
    className: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    section: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    effectiveFrom: {
      type: Date,
      required: true,
    },
    effectiveTo: {
      type: Date,
      default: null,
    },
    roomLabel: {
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
      enum: TIMETABLE_STATUS_VALUES,
      default: "active",
      index: true,
    },
    weeklySlots: {
      type: [weeklySlotSchema],
      default: [],
    },
    conflictSummary: {
      lastCheckedAt: {
        type: Date,
        default: null,
      },
      teacherConflictCount: {
        type: Number,
        default: 0,
        min: 0,
      },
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

classTimetableSchema.index({
  schoolId: 1,
  academicYear: 1,
  className: 1,
  section: 1,
  status: 1,
});
classTimetableSchema.index({
  schoolId: 1,
  "weeklySlots.teacherEmployeeCode": 1,
  "weeklySlots.dayOfWeek": 1,
});
classTimetableSchema.index({
  schoolId: 1,
  "weeklySlots.teacherName": 1,
  "weeklySlots.dayOfWeek": 1,
});
classTimetableSchema.index({
  className: "text",
  section: "text",
  academicYear: "text",
  "weeklySlots.subjectName": "text",
  "weeklySlots.teacherName": "text",
});

const ClassTimetable =
  mongoose.models.ClassTimetable ??
  mongoose.model("ClassTimetable", classTimetableSchema);

export default ClassTimetable;
