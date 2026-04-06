import mongoose from "mongoose";

import { STAFF_ATTENDANCE_STATUSES } from "../constants/attendance.js";

const staffAttendanceSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Staff",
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
      enum: STAFF_ATTENDANCE_STATUSES,
      required: true,
      index: true,
    },
    staffName: {
      type: String,
      required: true,
      trim: true,
    },
    employeeCode: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },
    designation: {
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

staffAttendanceSchema.index(
  { schoolId: 1, staff: 1, attendanceDateKey: 1 },
  { unique: true },
);
staffAttendanceSchema.index({
  schoolId: 1,
  attendanceDateKey: 1,
  department: 1,
});
staffAttendanceSchema.index({
  schoolId: 1,
  attendanceMonthKey: 1,
  staff: 1,
});
staffAttendanceSchema.index({
  staffName: "text",
  employeeCode: "text",
  department: "text",
  designation: "text",
});

const StaffAttendance =
  mongoose.models.StaffAttendance ??
  mongoose.model("StaffAttendance", staffAttendanceSchema);

export default StaffAttendance;
