import mongoose from "mongoose";

import {
  EXPENSE_PAYMENT_STATUS_VALUES,
  EXPENSE_STATUS_VALUES,
} from "../constants/expenses.js";

const categorySnapshotSchema = new mongoose.Schema(
  {
    categoryName: {
      type: String,
      required: true,
      trim: true,
    },
    categoryCode: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const partySnapshotSchema = new mongoose.Schema(
  {
    partyName: {
      type: String,
      required: true,
      trim: true,
    },
    partyCode: {
      type: String,
      default: "",
      trim: true,
    },
    partyType: {
      type: String,
      default: "",
      trim: true,
    },
    contactPerson: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const expenseEntrySchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    voucherNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    voucherDate: {
      type: Date,
      required: true,
    },
    expenseDate: {
      type: Date,
      required: true,
      index: true,
    },
    expenseTitle: {
      type: String,
      required: true,
      trim: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExpenseCategory",
      default: null,
      index: true,
    },
    categorySnapshot: {
      type: categorySnapshotSchema,
      required: true,
    },
    partyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExpenseParty",
      default: null,
      index: true,
    },
    partySnapshot: {
      type: partySnapshotSchema,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    deductionAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentModeName: {
      type: String,
      default: "",
      trim: true,
    },
    paymentModeCode: {
      type: String,
      default: "",
      trim: true,
    },
    paymentReferenceNumber: {
      type: String,
      default: "",
      trim: true,
    },
    paymentStatus: {
      type: String,
      enum: EXPENSE_PAYMENT_STATUS_VALUES,
      default: "pending",
      index: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: EXPENSE_STATUS_VALUES,
      default: "draft",
      index: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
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
    cancelledAt: {
      type: Date,
      default: null,
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

expenseEntrySchema.index(
  { schoolId: 1, voucherNumber: 1 },
  { unique: true },
);
expenseEntrySchema.index({
  expenseTitle: "text",
  voucherNumber: "text",
  "categorySnapshot.categoryName": "text",
  "partySnapshot.partyName": "text",
  paymentReferenceNumber: "text",
});

const ExpenseEntry =
  mongoose.models.ExpenseEntry ??
  mongoose.model("ExpenseEntry", expenseEntrySchema);

export default ExpenseEntry;
