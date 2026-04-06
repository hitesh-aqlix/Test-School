import mongoose from "mongoose";

const guardianSchema = new mongoose.Schema(
  {
    relation: {
      type: String,
      required: true,
      trim: true,
    },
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
      required: true,
      trim: true,
    },
    alternativePhoneNumber: {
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
    occupation: {
      type: String,
      default: "",
      trim: true,
    },
    address: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const documentMetadataSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "general",
      trim: true,
    },
    documentNumber: {
      type: String,
      default: "",
      trim: true,
    },
    fileName: {
      type: String,
      default: "",
      trim: true,
    },
    mimeType: {
      type: String,
      default: "",
      trim: true,
    },
    fileSizeKb: {
      type: Number,
      default: 0,
      min: 0,
    },
    url: {
      type: String,
      default: "",
      trim: true,
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: true,
  },
);

const promotionHistorySchema = new mongoose.Schema(
  {
    academicYear: {
      type: String,
      default: "",
      trim: true,
    },
    fromClassName: {
      type: String,
      default: "",
      trim: true,
    },
    fromSection: {
      type: String,
      default: "",
      trim: true,
    },
    toClassName: {
      type: String,
      default: "",
      trim: true,
    },
    toSection: {
      type: String,
      default: "",
      trim: true,
    },
    promotedOn: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["planned", "promoted", "retained"],
      default: "planned",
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

const studentSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    basicProfile: {
      firstName: {
        type: String,
        required: true,
        trim: true,
      },
      middleName: {
        type: String,
        default: "",
        trim: true,
      },
      lastName: {
        type: String,
        required: true,
        trim: true,
      },
      gender: {
        type: String,
        enum: ["male", "female", "other"],
        required: true,
      },
      dateOfBirth: {
        type: Date,
        required: true,
      },
      photoUrl: {
        type: String,
        default: "",
        trim: true,
      },
      bloodGroup: {
        type: String,
        default: "",
        trim: true,
      },
      nationality: {
        type: String,
        default: "",
        trim: true,
      },
    },
    academicInfo: {
      admissionNumber: {
        type: String,
        required: true,
        trim: true,
      },
      rollNumber: {
        type: String,
        required: true,
        trim: true,
      },
      admissionDate: {
        type: Date,
        required: true,
      },
      sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AcademicSession",
        required: true,
        index: true,
      },
      classId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Class",
        required: true,
        index: true,
      },
      sectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section",
        required: true,
        index: true,
      },
      stream: {
        type: String,
        default: "",
        trim: true,
      },
      house: {
        type: String,
        default: "",
        trim: true,
      },
      transportRoute: {
        type: String,
        default: "",
        trim: true,
      },
      previousSchool: {
        type: String,
        default: "",
        trim: true,
      },
      promotionHistory: {
        type: [promotionHistorySchema],
        default: [],
      },
      isPromotionReady: {
        type: Boolean,
        default: false,
      },
    },
    guardianInfo: {
      primaryGuardian: {
        type: guardianSchema,
        required: true,
      },
      secondaryGuardian: {
        type: guardianSchema,
        default: null,
      },
    },
    contactInfo: {
      email: {
        type: String,
        default: "",
        trim: true,
        lowercase: true,
      },
      phoneNumber: {
        type: String,
        default: "",
        trim: true,
      },
      alternativePhoneNumber: {
        type: String,
        default: "",
        trim: true,
      },
      currentAddress: {
        type: String,
        default: "",
        trim: true,
      },
      permanentAddress: {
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
      postalCode: {
        type: String,
        default: "",
        trim: true,
      },
      country: {
        type: String,
        default: "",
        trim: true,
      },
    },
    emergencyInfo: {
      contactName: {
        type: String,
        required: true,
        trim: true,
      },
      relation: {
        type: String,
        required: true,
        trim: true,
      },
      phoneNumber: {
        type: String,
        required: true,
        trim: true,
      },
      alternativePhoneNumber: {
        type: String,
        default: "",
        trim: true,
      },
      notes: {
        type: String,
        default: "",
        trim: true,
      },
    },
    medicalInfo: {
      allergies: {
        type: [String],
        default: [],
      },
      chronicConditions: {
        type: [String],
        default: [],
      },
      medications: {
        type: [String],
        default: [],
      },
      physicianName: {
        type: String,
        default: "",
        trim: true,
      },
      physicianContact: {
        type: String,
        default: "",
        trim: true,
      },
      notes: {
        type: String,
        default: "",
        trim: true,
      },
    },
    documents: {
      type: [documentMetadataSchema],
      default: [],
    },
    portalAccess: {
      email: {
        type: String,
        default: "",
        trim: true,
        lowercase: true,
      },
      enabled: {
        type: Boolean,
        default: false,
      },
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
    studentStatus: {
      type: String,
      enum: [
        "enrolled",
        "inactive",
        "promoted",
        "graduated",
        "transferred",
        "alumni",
        "suspended",
      ],
      default: "enrolled",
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

studentSchema.index(
  { schoolId: 1, "academicInfo.admissionNumber": 1 },
  { unique: true },
);
studentSchema.index(
  {
    schoolId: 1,
    "academicInfo.className": 1,
    "academicInfo.section": 1,
    "academicInfo.rollNumber": 1,
  },
  { unique: true },
);
studentSchema.index({
  "basicProfile.firstName": "text",
  "basicProfile.lastName": "text",
  "academicInfo.admissionNumber": "text",
  "academicInfo.rollNumber": "text",
});

const Student = mongoose.model("Student", studentSchema);

export default Student;

