import mongoose from "mongoose";

const academicSessionSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
    isCurrent: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["upcoming", "active", "completed", "archived"],
      default: "upcoming",
    },
    metadata: {
      totalClasses: {
        type: Number,
        default: 0,
      },
      totalSections: {
        type: Number,
        default: 0,
      },
      totalStudents: {
        type: Number,
        default: 0,
      },
      totalStaff: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  },
);

// Ensure only one session can be current at a time
academicSessionSchema.pre("save", async function (next) {
  if (this.isCurrent && this.isModified("isCurrent")) {
    await this.constructor.updateMany(
      { schoolId: this.schoolId, _id: { $ne: this._id } },
      { isCurrent: false }
    );
  }
  next();
});

// Indexes
academicSessionSchema.index({ schoolId: 1, name: 1 }, { unique: true });
academicSessionSchema.index({ schoolId: 1, isCurrent: 1 });
academicSessionSchema.index({ schoolId: 1, status: 1 });

export default mongoose.model("AcademicSession", academicSessionSchema);