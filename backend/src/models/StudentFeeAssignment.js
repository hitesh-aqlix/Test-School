import mongoose from "mongoose";

import {
  FEE_ASSIGNMENT_PAYMENT_STATUS_VALUES,
  FEE_BILLING_CYCLE_VALUES,
  FEE_DISCOUNT_TYPE_VALUES,
  FEE_STATUS_VALUES,
} from "../constants/fees.js";

const assignedFeeItemSchema = new mongoose.Schema(
  {
    feeTypeName: {
      type: String,
      required: true,
      trim: true,
    },
    feeTypeCode: {
      type: String,
      default: "",
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    discountType: {
      type: String,
      enum: FEE_DISCOUNT_TYPE_VALUES,
      default: "none",
    },
    discountValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    concessionAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    netAmount: {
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

const studentSnapshotSchema = new mongoose.Schema(
  {
    fullName: {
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
      default: "",
      trim: true,
    },
    className: {
      type: String,
      required: true,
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

const studentFeeAssignmentSchema = new mongoose.Schema(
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
    feeStructureId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeeStructure",
      default: null,
      index: true,
    },
    assignmentLabel: {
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
    billingCycle: {
      type: String,
      enum: FEE_BILLING_CYCLE_VALUES,
      default: "term",
    },
    assignedOn: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    studentSnapshot: {
      type: studentSnapshotSchema,
      required: true,
    },
    feeItems: {
      type: [assignedFeeItemSchema],
      default: [],
    },
    grossAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalDiscountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalConcessionAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPaymentDiscountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    payableAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lateFeeCollectedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    balanceAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    receiptCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: FEE_ASSIGNMENT_PAYMENT_STATUS_VALUES,
      default: "unpaid",
      index: true,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: FEE_STATUS_VALUES,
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

studentFeeAssignmentSchema.index(
  { schoolId: 1, studentId: 1, assignmentLabel: 1, academicYear: 1 },
  { unique: true },
);
studentFeeAssignmentSchema.index({
  schoolId: 1,
  "studentSnapshot.className": 1,
  "studentSnapshot.section": 1,
  paymentStatus: 1,
});
studentFeeAssignmentSchema.index({
  assignmentLabel: "text",
  "studentSnapshot.fullName": "text",
  "studentSnapshot.admissionNumber": "text",
  academicYear: "text",
});

const StudentFeeAssignment =
  mongoose.models.StudentFeeAssignment ??
  mongoose.model("StudentFeeAssignment", studentFeeAssignmentSchema);

export default StudentFeeAssignment;
