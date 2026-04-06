import mongoose from "mongoose";

import { EXPENSE_CATEGORY_STATUS_VALUES } from "../constants/expenses.js";

const expenseCategorySchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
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
    description: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: EXPENSE_CATEGORY_STATUS_VALUES,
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

expenseCategorySchema.index(
  { schoolId: 1, categoryName: 1 },
  { unique: true },
);
expenseCategorySchema.index({
  categoryName: "text",
  categoryCode: "text",
  description: "text",
});

const ExpenseCategory =
  mongoose.models.ExpenseCategory ??
  mongoose.model("ExpenseCategory", expenseCategorySchema);

export default ExpenseCategory;
