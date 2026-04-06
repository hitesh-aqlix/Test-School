import mongoose from "mongoose";

import {
  CASHBOOK_ENTRY_TYPE_VALUES,
  CASHBOOK_SOURCE_TYPE_VALUES,
  CASHBOOK_STATUS_VALUES,
} from "../constants/expenses.js";

const cashbookEntrySchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    transactionDate: {
      type: Date,
      required: true,
      index: true,
    },
    voucherNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    voucherType: {
      type: String,
      default: "payment",
      trim: true,
    },
    entryType: {
      type: String,
      enum: CASHBOOK_ENTRY_TYPE_VALUES,
      required: true,
      index: true,
    },
    sourceType: {
      type: String,
      enum: CASHBOOK_SOURCE_TYPE_VALUES,
      default: "expense",
      index: true,
    },
    sourceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true,
    },
    expenseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExpenseEntry",
      default: null,
      index: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExpenseCategory",
      default: null,
      index: true,
    },
    categorySnapshot: {
      categoryName: {
        type: String,
        default: "",
        trim: true,
      },
      categoryCode: {
        type: String,
        default: "",
        trim: true,
      },
    },
    partyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExpenseParty",
      default: null,
      index: true,
    },
    partySnapshot: {
      partyName: {
        type: String,
        default: "",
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
    description: {
      type: String,
      default: "",
      trim: true,
    },
    debitAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    creditAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: CASHBOOK_STATUS_VALUES,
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
    voidedAt: {
      type: Date,
      default: null,
    },
    voidedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

cashbookEntrySchema.index(
  { schoolId: 1, expenseId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      expenseId: {
        $type: "objectId",
      },
    },
  },
);
cashbookEntrySchema.index({
  voucherNumber: "text",
  "categorySnapshot.categoryName": "text",
  "partySnapshot.partyName": "text",
  paymentReferenceNumber: "text",
  description: "text",
});

const CashbookEntry =
  mongoose.models.CashbookEntry ??
  mongoose.model("CashbookEntry", cashbookEntrySchema);

export default CashbookEntry;
