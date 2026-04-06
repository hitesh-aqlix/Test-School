import mongoose from "mongoose";

import { STUDENT_ATTENDANCE_STATUSES } from "../constants/attendance.js";

const studentAttendanceSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    attendanceDate: {
      type: Date,
      required: true,
      index: true,
    },
    attendanceDateKey: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    attendanceMonthKey: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    attendanceStatus: {
      type: String,
      enum: STUDENT_ATTENDANCE_STATUSES,
      required: true,
      index: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    admissionNumber: {
      type: String,
      required: true,
      trim: true,
    },
    rollNumber: {
      type: String,
      required: true,
      trim: true,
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
    academicYear: {
      type: String,
      default: "",
      trim: true,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
    source: {
      type: String,
      default: "manual",
      trim: true,
    },
    markedBy: {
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

studentAttendanceSchema.index(
  { schoolId: 1, student: 1, attendanceDateKey: 1 },
  { unique: true },
);
studentAttendanceSchema.index({
  schoolId: 1,
  attendanceDateKey: 1,
  className: 1,
  section: 1,
});
studentAttendanceSchema.index({
  schoolId: 1,
  attendanceMonthKey: 1,
  student: 1,
});
studentAttendanceSchema.index({
  studentName: "text",
  admissionNumber: "text",
  rollNumber: "text",
  className: "text",
  section: "text",
});

const StudentAttendance =
  mongoose.models.StudentAttendance ??
  mongoose.model("StudentAttendance", studentAttendanceSchema);

export default StudentAttendance;
