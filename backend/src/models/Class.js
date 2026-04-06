import mongoose from "mongoose";

const classSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicSession",
      required: true,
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
    numericValue: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    stream: {
      type: String,
      default: "",
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    metadata: {
      totalSections: {
        type: Number,
        default: 0,
      },
      totalStudents: {
        type: Number,
        default: 0,
      },
      totalSubjects: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
classSchema.index({ schoolId: 1, sessionId: 1, name: 1 }, { unique: true });
classSchema.index({ schoolId: 1, sessionId: 1, numericValue: 1 });
classSchema.index({ schoolId: 1, isActive: 1 });

export default mongoose.model("Class", classSchema);