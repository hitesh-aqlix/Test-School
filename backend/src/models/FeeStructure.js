import mongoose from "mongoose";

import {
  FEE_BILLING_CYCLE_VALUES,
  FEE_DISCOUNT_TYPE_VALUES,
  FEE_STATUS_VALUES,
} from "../constants/fees.js";

const feeItemSchema = new mongoose.Schema(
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
    concessionAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isOptional: {
      type: Boolean,
      default: false,
    },
    isRecurring: {
      type: Boolean,
      default: false,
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

const feeStructureSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      default: "",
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
      default: "",
      trim: true,
      index: true,
    },
    billingCycle: {
      type: String,
      enum: FEE_BILLING_CYCLE_VALUES,
      default: "term",
    },
    dueDate: {
      type: Date,
      default: null,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    feeItems: {
      type: [feeItemSchema],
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
    netAmount: {
      type: Number,
      default: 0,
      min: 0,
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

feeStructureSchema.index(
  { schoolId: 1, academicYear: 1, className: 1, section: 1, title: 1 },
  { unique: true },
);
feeStructureSchema.index({
  title: "text",
  code: "text",
  academicYear: "text",
  className: "text",
  section: "text",
  "feeItems.feeTypeName": "text",
});

const FeeStructure =
  mongoose.models.FeeStructure ??
  mongoose.model("FeeStructure", feeStructureSchema);

export default FeeStructure;
