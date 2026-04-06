import mongoose from "mongoose";

const schoolProfileSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
    },
    schoolName: {
      type: String,
      required: true,
      trim: true,
    },
    logo: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    alternatePhone: {
      type: String,
      default: "",
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    pincode: {
      type: String,
      required: true,
      trim: true,
    },
    affiliationNumber: {
      type: String,
      default: "",
      trim: true,
    },
    registrationNumber: {
      type: String,
      default: "",
      trim: true,
    },
    managementContactName: {
      type: String,
      required: true,
      trim: true,
    },
    managementContactPhone: {
      type: String,
      required: true,
      trim: true,
    },
    academicYearStart: {
      type: Date,
      required: true,
    },
    academicYearEnd: {
      type: Date,
      required: true,
    },
    schoolCode: {
      type: String,
      required: true,
      trim: true,
    },
    website: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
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

schoolProfileSchema.index({
  schoolName: "text",
  schoolCode: "text",
  email: "text",
  city: "text",
  state: "text",
  country: "text",
  managementContactName: "text",
});

const SchoolProfile = mongoose.model("SchoolProfile", schoolProfileSchema);

export default SchoolProfile;
