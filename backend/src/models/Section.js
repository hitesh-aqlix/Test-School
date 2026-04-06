import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema(
  {
    schoolId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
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
    capacity: {
      type: Number,
      default: 40,
      min: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    metadata: {
      totalStudents: {
        type: Number,
        default: 0,
      },
      classTeacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
sectionSchema.index({ schoolId: 1, classId: 1, name: 1 }, { unique: true });
sectionSchema.index({ schoolId: 1, sessionId: 1 });
sectionSchema.index({ schoolId: 1, isActive: 1 });

export default mongoose.model("Section", sectionSchema);