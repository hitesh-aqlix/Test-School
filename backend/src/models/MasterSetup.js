import mongoose from "mongoose";

import { MASTER_SETUP_DEFINITIONS } from "../constants/masterSetup.js";

const buildMasterSetupSchema = () => {
  const schema = new mongoose.Schema(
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
      normalizedName: {
        type: String,
        required: true,
        trim: true,
      },
      code: {
        type: String,
        default: "",
        trim: true,
      },
      normalizedCode: {
        type: String,
        default: "",
        trim: true,
      },
      shortName: {
        type: String,
        default: "",
        trim: true,
      },
      description: {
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
      sortOrder: {
        type: Number,
        default: 0,
      },
      metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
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

  schema.index({ schoolId: 1, normalizedName: 1 }, { unique: true });
  schema.index(
    { schoolId: 1, normalizedCode: 1 },
    {
      unique: true,
      partialFilterExpression: {
        normalizedCode: {
          $gt: "",
        },
      },
    },
  );
  schema.index({
    name: "text",
    code: "text",
    shortName: "text",
    description: "text",
  });

  return schema;
};

const createMasterModel = ({ modelName, collectionName }) =>
  mongoose.models[modelName] ??
  mongoose.model(modelName, buildMasterSetupSchema(), collectionName);

export const ClassMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS.classes,
);
export const SectionMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS.sections,
);
export const SubjectMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS.subjects,
);
export const AcademicYearMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS["academic-years"],
);
export const FeeTypeMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS["fee-types"],
);
export const ExamTypeMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS["exam-types"],
);
export const DepartmentMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS.departments,
);
export const DesignationMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS.designations,
);
export const PaymentModeMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS["payment-modes"],
);
export const HolidayTypeMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS["holiday-types"],
);
export const CategoryMaster = createMasterModel(
  MASTER_SETUP_DEFINITIONS.categories,
);

export const masterSetupModels = Object.freeze({
  classes: ClassMaster,
  sections: SectionMaster,
  subjects: SubjectMaster,
  "academic-years": AcademicYearMaster,
  "fee-types": FeeTypeMaster,
  "exam-types": ExamTypeMaster,
  departments: DepartmentMaster,
  designations: DesignationMaster,
  "payment-modes": PaymentModeMaster,
  "holiday-types": HolidayTypeMaster,
  categories: CategoryMaster,
});

export const getMasterSetupModel = (masterKey) =>
  masterSetupModels[masterKey] ?? null;
