import mongoose from "mongoose";

const qualificationSchema = new mongoose.Schema(
  {
    qualification: {
      type: String,
      required: true,
      trim: true,
    },
    specialization: {
      type: String,
      default: "",
      trim: true,
    },
    institution: {
      type: String,
      default: "",
      trim: true,
    },
    yearOfPassing: {
      type: String,
      default: "",
      trim: true,
    },
    score: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    _id: true,
  },
);

const staffSchema = new mongoose.Schema(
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
      photoUrl: {
        type: String,
        default: "",
        trim: true,
      },
    },
    employmentInfo: {
      employeeCode: {
        type: String,
        required: true,
        trim: true,
      },
      department: {
        type: String,
        required: true,
        trim: true,
      },
      designation: {
        type: String,
        required: true,
        trim: true,
      },
      joiningDate: {
        type: Date,
        required: true,
      },
      employmentType: {
        type: String,
        default: "full-time",
        trim: true,
      },
    },
    contactInfo: {
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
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
    },
    qualifications: {
      type: [qualificationSchema],
      default: [],
    },
    bankInfo: {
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
      branchName: {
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
    status: {
      type: String,
      enum: ["active", "inactive"],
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

staffSchema.index(
  { schoolId: 1, "employmentInfo.employeeCode": 1 },
  { unique: true },
);
staffSchema.index({
  "basicProfile.firstName": "text",
  "basicProfile.lastName": "text",
  "employmentInfo.employeeCode": "text",
  "employmentInfo.department": "text",
  "employmentInfo.designation": "text",
  "contactInfo.email": "text",
});

const Staff = mongoose.model("Staff", staffSchema);

export default Staff;
