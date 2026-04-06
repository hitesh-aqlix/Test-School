import mongoose from "mongoose";

const appSettingsSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
      unique: true,
    },
    currentAcademicYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MasterAcademicYear",
      default: null,
    },
    timezone: {
      type: String,
      default: "UTC",
      trim: true,
    },
    dateFormat: {
      type: String,
      enum: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"],
      default: "DD/MM/YYYY",
    },
    currency: {
      type: String,
      default: "INR",
      trim: true,
    },
    language: {
      type: String,
      default: "en",
      trim: true,
    },
    theme: {
      type: String,
      enum: ["light", "dark", "auto"],
      default: "light",
    },
    notifications: {
      emailEnabled: {
        type: Boolean,
        default: true,
      },
      smsEnabled: {
        type: Boolean,
        default: false,
      },
      pushEnabled: {
        type: Boolean,
        default: true,
      },
    },
    security: {
      passwordMinLength: {
        type: Number,
        default: 8,
        min: 6,
        max: 128,
      },
      sessionTimeout: {
        type: Number,
        default: 480, // minutes
        min: 15,
        max: 1440,
      },
      maxLoginAttempts: {
        type: Number,
        default: 5,
        min: 3,
        max: 10,
      },
    },
    features: {
      attendanceAutoMark: {
        type: Boolean,
        default: false,
      },
      feeAutoCalculation: {
        type: Boolean,
        default: true,
      },
      examResultAutoPublish: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  },
);

const AppSettings = mongoose.model("AppSettings", appSettingsSchema);

export default AppSettings;