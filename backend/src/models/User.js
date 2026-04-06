import mongoose from "mongoose";

import { ROLE_VALUES, ROLES } from "../constants/roles.js";

const profileSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      default: "",
      trim: true,
    },
    phoneNumber: {
      type: String,
      default: "",
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: "",
      trim: true,
    },
    admissionNumber: {
      type: String,
      default: "",
      trim: true,
    },
    employeeId: {
      type: String,
      default: "",
      trim: true,
    },
    className: {
      type: String,
      default: "",
      trim: true,
    },
    section: {
      type: String,
      default: "",
      trim: true,
    },
    guardianName: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ROLE_VALUES,
      default: ROLES.STUDENT,
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
    schoolId: {
      type: String,
      default: "default-school",
      trim: true,
      index: true,
    },
    permissions: {
      type: [String],
      default: [],
    },
    // Role-based relationships
    academicInfo: {
      sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AcademicSession",
        default: null,
        index: true,
      },
      classId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Class",
        default: null,
        index: true,
      },
      sectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section",
        default: null,
        index: true,
      },
    },
    // Staff assignments
    staffAssignments: [{
      subjectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MasterSetup",
        required: true,
      },
      classId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Class",
        required: true,
      },
      sectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section",
        required: true,
      },
      sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AcademicSession",
        required: true,
      },
      isClassTeacher: {
        type: Boolean,
        default: false,
      },
      _id: false,
    }],
    profile: {
      type: profileSchema,
      required: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    passwordChangedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

export default User;

