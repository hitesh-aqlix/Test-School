import mongoose from "mongoose";

import {
  PARTY_STATUS_VALUES,
  PARTY_TYPE_VALUES,
} from "../constants/expenses.js";

const bankMetadataSchema = new mongoose.Schema(
  {
    bankName: {
      type: String,
      default: "",
      trim: true,
    },
    accountHolderName: {
      type: String,
      default: "",
      trim: true,
    },
    accountNumberMasked: {
      type: String,
      default: "",
      trim: true,
    },
    ifscCode: {
      type: String,
      default: "",
      trim: true,
    },
    upiId: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const expensePartySchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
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
      enum: PARTY_TYPE_VALUES,
      default: "vendor",
      index: true,
    },
    contactPerson: {
      type: String,
      default: "",
      trim: true,
    },
    phoneNumber: {
      type: String,
      default: "",
      trim: true,
    },
    alternatePhoneNumber: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },
    taxIdentifier: {
      type: String,
      default: "",
      trim: true,
    },
    address: {
      type: String,
      default: "",
      trim: true,
    },
    city: {
      type: String,
      default: "",
      trim: true,
    },
    state: {
      type: String,
      default: "",
      trim: true,
    },
    country: {
      type: String,
      default: "",
      trim: true,
    },
    pincode: {
      type: String,
      default: "",
      trim: true,
    },
    bankMetadata: {
      type: bankMetadataSchema,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: PARTY_STATUS_VALUES,
      default: "active",
      index: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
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

expensePartySchema.index(
  { schoolId: 1, partyName: 1 },
  { unique: true },
);
expensePartySchema.index({
  partyName: "text",
  partyCode: "text",
  contactPerson: "text",
  phoneNumber: "text",
  email: "text",
  taxIdentifier: "text",
});

const ExpenseParty =
  mongoose.models.ExpenseParty ??
  mongoose.model("ExpenseParty", expensePartySchema);

export default ExpenseParty;
