import mongoose from "mongoose";

import { FEE_PAYMENT_STATUS_VALUES } from "../constants/fees.js";

const receiptStudentSnapshotSchema = new mongoose.Schema(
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

const feePaymentSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentFeeAssignment",
      required: true,
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    receiptNumber: {
      type: String,
      required: true,
      trim: true,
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
    paymentDate: {
      type: Date,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    lateFeeAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    discountAppliedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentMode: {
      type: String,
      required: true,
      trim: true,
    },
    referenceNumber: {
      type: String,
      default: "",
      trim: true,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
    studentSnapshot: {
      type: receiptStudentSnapshotSchema,
      required: true,
    },
    status: {
      type: String,
      enum: FEE_PAYMENT_STATUS_VALUES,
      default: "posted",
      index: true,
    },
    collectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

feePaymentSchema.index(
  { schoolId: 1, receiptNumber: 1 },
  { unique: true },
);
feePaymentSchema.index({
  schoolId: 1,
  studentId: 1,
  paymentDate: -1,
});
feePaymentSchema.index({
  receiptNumber: "text",
  assignmentLabel: "text",
  "studentSnapshot.fullName": "text",
  "studentSnapshot.admissionNumber": "text",
  paymentMode: "text",
});

const FeePayment =
  mongoose.models.FeePayment ?? mongoose.model("FeePayment", feePaymentSchema);

export default FeePayment;
