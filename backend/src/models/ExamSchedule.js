import mongoose from "mongoose";

import { EXAM_SCHEDULE_STATUS_VALUES } from "../constants/exams.js";

const subjectScheduleSchema = new mongoose.Schema(
  {
    subjectName: {
      type: String,
      required: true,
      trim: true,
    },
    subjectCode: {
      type: String,
      default: "",
      trim: true,
    },
    examDate: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      default: "",
      trim: true,
    },
    endTime: {
      type: String,
      default: "",
      trim: true,
    },
    maxMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    passMarks: {
      type: Number,
      default: 0,
      min: 0,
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

const examScheduleSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    examTypeName: {
      type: String,
      required: true,
      trim: true,
    },
    examTypeCode: {
      type: String,
      default: "",
      trim: true,
    },
    examName: {
      type: String,
      required: true,
      trim: true,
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
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      default: null,
    },
    subjectSchedules: {
      type: [subjectScheduleSchema],
      default: [],
    },
    subjectCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalMaxMarks: {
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
      enum: EXAM_SCHEDULE_STATUS_VALUES,
      default: "draft",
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

examScheduleSchema.index(
  {
    schoolId: 1,
    academicYear: 1,
    className: 1,
    section: 1,
    examName: 1,
  },
  { unique: true },
);
examScheduleSchema.index({
  examTypeName: "text",
  examName: "text",
  academicYear: "text",
  className: "text",
  section: "text",
  "subjectSchedules.subjectName": "text",
  "subjectSchedules.subjectCode": "text",
  "subjectSchedules.teacherName": "text",
});

const ExamSchedule =
  mongoose.models.ExamSchedule ??
  mongoose.model("ExamSchedule", examScheduleSchema);

export default ExamSchedule;
