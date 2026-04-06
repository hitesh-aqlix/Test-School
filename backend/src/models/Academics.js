import mongoose from "mongoose";

import {
  ACADEMIC_STATUS_VALUES,
  academicsEntityDefinitions,
} from "../constants/academics.js";

const buildSchemaField = (config) => {
  if (config.type === "string") {
    return {
      type: String,
      trim: true,
      default: config.required ? undefined : "",
      ...(config.required ? { required: true } : {}),
      ...(config.max ? { maxlength: config.max } : {}),
      ...(config.options ? { enum: config.options } : {}),
    };
  }

  if (config.type === "number") {
    return {
      type: Number,
      default: null,
      ...(config.min !== undefined ? { min: config.min } : {}),
      ...(config.max !== undefined ? { max: config.max } : {}),
    };
  }

  if (config.type === "boolean") {
    return {
      type: Boolean,
      default: false,
    };
  }

  if (config.type === "date") {
    return {
      type: Date,
      default: config.required ? undefined : null,
      ...(config.required ? { required: true } : {}),
    };
  }

  if (config.type === "stringArray") {
    return {
      type: [String],
      default: [],
    };
  }

  return {
    type: String,
    trim: true,
    default: "",
  };
};

const buildAcademicSchema = (definition) => {
  const entityFields = Object.entries(definition.fields).reduce(
    (fields, [fieldKey, config]) => ({
      ...fields,
      [fieldKey]: buildSchemaField(config),
    }),
    {},
  );

  const schema = new mongoose.Schema(
    {
      schoolId: {
        type: String,
        required: true,
        trim: true,
        index: true,
      },
      status: {
        type: String,
        enum: ACADEMIC_STATUS_VALUES,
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
      ...entityFields,
    },
    {
      timestamps: true,
    },
  );

  schema.index({ schoolId: 1, status: 1 });

  ["academicYear", "className", "section", "startDate"].forEach((fieldKey) => {
    if (definition.fields[fieldKey]) {
      schema.index({
        schoolId: 1,
        [fieldKey]: 1,
      });
    }
  });

  if (definition.searchFields?.length) {
    schema.index(
      definition.searchFields.reduce(
        (index, fieldKey) => ({
          ...index,
          [fieldKey]: "text",
        }),
        {},
      ),
    );
  }

  return schema;
};

const createAcademicModel = (definition) =>
  mongoose.models[definition.modelName] ??
  mongoose.model(
    definition.modelName,
    buildAcademicSchema(definition),
    definition.collectionName,
  );

export const academicModels = Object.entries(academicsEntityDefinitions).reduce(
  (models, [entityKey, definition]) => ({
    ...models,
    [entityKey]: createAcademicModel(definition),
  }),
  {},
);

export const getAcademicModel = (entityKey) => academicModels[entityKey] ?? null;

