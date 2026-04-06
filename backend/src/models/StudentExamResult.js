import mongoose from "mongoose";

import {
  EXAM_OVERALL_RESULT_VALUES,
  EXAM_RESULT_RECORD_STATUS_VALUES,
  EXAM_SUBJECT_ATTENDANCE_VALUES,
  EXAM_SUBJECT_RESULT_VALUES,
} from "../constants/exams.js";

const subjectResultSchema = new mongoose.Schema(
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
    obtainedMarks: {
      type: Number,
      default: null,
      min: 0,
    },
    attendanceStatus: {
      type: String,
      enum: EXAM_SUBJECT_ATTENDANCE_VALUES,
      default: "present",
    },
    resultStatus: {
      type: String,
      enum: EXAM_SUBJECT_RESULT_VALUES,
      default: "pending",
    },
    grade: {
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

const studentSnapshotSchema = new mongoose.Schema(
  {
    studentName: {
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
  {
    _id: false,
  },
);

const studentExamResultSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    examSchedule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExamSchedule",
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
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
    examTypeName: {
      type: String,
      required: true,
      trim: true,
    },
    examName: {
      type: String,
      required: true,
      trim: true,
    },
    studentSnapshot: {
      type: studentSnapshotSchema,
      required: true,
    },
    subjectResults: {
      type: [subjectResultSchema],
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
    totalObtainedMarks: {
      type: Number,
      default: 0,
      min: 0,
    },
    percentage: {
      type: Number,
      default: 0,
      min: 0,
    },
    passCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    failCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    absentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    overallResult: {
      type: String,
      enum: EXAM_OVERALL_RESULT_VALUES,
      default: "incomplete",
      index: true,
    },
    rank: {
      type: Number,
      default: null,
      min: 1,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: EXAM_RESULT_RECORD_STATUS_VALUES,
      default: "draft",
      index: true,
    },
    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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
  },
  {
    timestamps: true,
  },
);

studentExamResultSchema.index(
  {
    schoolId: 1,
    examSchedule: 1,
    student: 1,
  },
  { unique: true },
);
studentExamResultSchema.index({
  examName: "text",
  examTypeName: "text",
  "studentSnapshot.studentName": "text",
  "studentSnapshot.admissionNumber": "text",
  "studentSnapshot.rollNumber": "text",
});

const StudentExamResult =
  mongoose.models.StudentExamResult ??
  mongoose.model("StudentExamResult", studentExamResultSchema);

export default StudentExamResult;
