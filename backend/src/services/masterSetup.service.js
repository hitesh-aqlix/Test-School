import mongoose from "mongoose";

import {
  MASTER_STATUS_VALUES,
  getMasterSetupDefinition,
} from "../constants/masterSetup.js";
import { getMasterSetupModel } from "../models/MasterSetup.js";
import ApiError from "../utils/apiError.js";
import { serializeMasterSetupRecord } from "../utils/masterSetupSerializer.js";

const MAX_PAGE_SIZE = 50;

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeString = (value, { fallback = "" } = {}) =>
  typeof value === "string" ? value.trim() : fallback;

const normalizeBoolean = (value) => {
  if (typeof value === "boolean") {
    return value;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return false;
};

const normalizeNumber = (value, fallback = null) => {
  if (value === "" || value === null || value === undefined) {
    return fallback;
  }

  const numericValue = Number(value);
  return Number.isNaN(numericValue) ? fallback : numericValue;
};

const normalizeDate = (value) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizeMetadata = (definition, metadata = {}) =>
  Object.entries(definition.metadataFields ?? {}).reduce(
    (accumulator, [fieldKey, config]) => {
      const fieldValue = metadata[fieldKey];

      if (config.type === "string") {
        accumulator[fieldKey] = normalizeString(fieldValue);
      }

      if (config.type === "number") {
        accumulator[fieldKey] = normalizeNumber(fieldValue);
      }

      if (config.type === "boolean") {
        accumulator[fieldKey] = normalizeBoolean(fieldValue);
      }

      if (config.type === "date") {
        accumulator[fieldKey] = normalizeDate(fieldValue);
      }

      return accumulator;
    },
    {},
  );

const normalizeKeyValue = (value) => normalizeString(value).toLowerCase();

const getMasterContext = (masterKey) => {
  const definition = getMasterSetupDefinition(masterKey);
  const Model = getMasterSetupModel(masterKey);

  if (!definition || !Model) {
    throw new ApiError(404, "Master setup type is not available.");
  }

  return {
    definition,
    Model,
  };
};

const validateMetadataRules = ({ definition, metadata }) => {
  Object.entries(definition.metadataFields ?? {}).forEach(([fieldKey, config]) => {
    const fieldValue = metadata[fieldKey];
    const isEmpty =
      fieldValue === undefined ||
      fieldValue === null ||
      fieldValue === "";

    if (config.required && isEmpty) {
      throw new ApiError(422, `${config.label} is required.`);
    }
  });

  if (definition.key === "academic-years") {
    const startDate = metadata.startDate ? new Date(metadata.startDate) : null;
    const endDate = metadata.endDate ? new Date(metadata.endDate) : null;

    if (
      startDate &&
      endDate &&
      !Number.isNaN(startDate.getTime()) &&
      !Number.isNaN(endDate.getTime()) &&
      startDate > endDate
    ) {
      throw new ApiError(
        422,
        "Academic year start date must be before the end date.",
      );
    }
  }
};

const buildMasterPayload = ({ definition, input, schoolId }) => {
  const normalizedName = normalizeString(input.name);
  const normalizedCode = normalizeString(input.code);
  const metadata = normalizeMetadata(definition, input.metadata ?? {});

  validateMetadataRules({
    definition,
    metadata,
  });

  return {
    schoolId,
    name: normalizedName,
    normalizedName: normalizeKeyValue(normalizedName),
    code: normalizedCode,
    normalizedCode: normalizeKeyValue(normalizedCode),
    shortName: normalizeString(input.shortName),
    description: normalizeString(input.description),
    status: MASTER_STATUS_VALUES.includes(input.status) ? input.status : "active",
    sortOrder: normalizeNumber(input.sortOrder, 0) ?? 0,
    metadata,
  };
};

const mergeRecordInput = (currentRecord, input = {}) => ({
  name: input.name ?? currentRecord.name,
  code: input.code ?? currentRecord.code,
  shortName: input.shortName ?? currentRecord.shortName,
  description: input.description ?? currentRecord.description,
  status: input.status ?? currentRecord.status,
  sortOrder: input.sortOrder ?? currentRecord.sortOrder,
  metadata: {
    ...(currentRecord.metadata ?? {}),
    ...(input.metadata ?? {}),
  },
});

const parseListOptions = (query = {}) => {
  const page = Math.max(Number(query.page ?? 1) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit ?? 10) || 10, 1),
    MAX_PAGE_SIZE,
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const buildListQuery = ({ schoolId, filters }) => {
  const query = {
    schoolId,
  };

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search), "i");
    query.$or = [
      { name: regex },
      { code: regex },
      { shortName: regex },
      { description: regex },
    ];
  }

  if (MASTER_STATUS_VALUES.includes(filters.status)) {
    query.status = filters.status;
  }

  return query;
};

const findRecordOrThrow = async ({ Model, recordId, schoolId, label }) => {
  const record = await Model.findOne({
    _id: recordId,
    schoolId,
  }).lean();

  if (!record) {
    throw new ApiError(404, `${label} record not found.`);
  }

  return record;
};

const ensureUniqueRecord = async ({
  Model,
  schoolId,
  name,
  code,
  label,
  excludeRecordId = null,
}) => {
  const normalizedName = normalizeKeyValue(name);
  const normalizedCode = normalizeKeyValue(code);

  const duplicateQuery = {
    schoolId,
    ...(excludeRecordId
      ? {
          _id: {
            $ne: new mongoose.Types.ObjectId(excludeRecordId),
          },
        }
      : {}),
    $or: [{ normalizedName }],
  };

  if (normalizedCode) {
    duplicateQuery.$or.push({ normalizedCode });
  }

  const duplicateRecord = await Model.findOne(duplicateQuery).lean();

  if (duplicateRecord) {
    throw new ApiError(
      409,
      `${label} with the same name or code already exists.`,
    );
  }
};

const updateCurrentAcademicYear = async ({
  Model,
  schoolId,
  recordId,
  metadata,
}) => {
  if (!metadata.isCurrent) {
    return;
  }

  await Model.updateMany(
    {
      schoolId,
      _id: {
        $ne: recordId,
      },
    },
    {
      $set: {
        "metadata.isCurrent": false,
      },
    },
  );
};

export const listMasterRecords = async ({ masterKey, query, user }) => {
  const { definition, Model } = getMasterContext(masterKey);
  const filters = {
    search: normalizeString(query.search),
    status: normalizeString(query.status, { fallback: "active" }) || "active",
  };
  const { page, limit, skip } = parseListOptions(query);
  const listQuery = buildListQuery({
    schoolId: user.schoolId,
    filters,
  });

  const [records, total] = await Promise.all([
    Model.find(listQuery)
      .sort(definition.defaultSort ?? { updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Model.countDocuments(listQuery),
  ]);

  return {
    records: records.map((record) =>
      serializeMasterSetupRecord(record, definition),
    ),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      filters,
    },
    definition,
  };
};

export const getMasterRecordById = async ({ masterKey, recordId, user }) => {
  const { definition, Model } = getMasterContext(masterKey);
  const record = await findRecordOrThrow({
    Model,
    recordId,
    schoolId: user.schoolId,
    label: definition.singularLabel,
  });

  return serializeMasterSetupRecord(record, definition);
};

export const createMasterRecord = async ({ masterKey, input, user }) => {
  const { definition, Model } = getMasterContext(masterKey);
  const payload = buildMasterPayload({
    definition,
    input,
    schoolId: user.schoolId,
  });

  await ensureUniqueRecord({
    Model,
    schoolId: user.schoolId,
    name: payload.name,
    code: payload.code,
    label: definition.singularLabel,
  });

  payload.createdBy = user.id;
  payload.updatedBy = user.id;

  const createdRecord = await Model.create(payload);

  await updateCurrentAcademicYear({
    Model,
    schoolId: user.schoolId,
    recordId: createdRecord._id,
    metadata: payload.metadata,
  });

  const record = await Model.findById(createdRecord._id).lean();
  return serializeMasterSetupRecord(record, definition);
};

export const updateMasterRecord = async ({ masterKey, recordId, input, user }) => {
  const { definition, Model } = getMasterContext(masterKey);
  const currentRecord = await findRecordOrThrow({
    Model,
    recordId,
    schoolId: user.schoolId,
    label: definition.singularLabel,
  });
  const mergedInput = mergeRecordInput(currentRecord, input);
  const payload = buildMasterPayload({
    definition,
    input: mergedInput,
    schoolId: user.schoolId,
  });

  await ensureUniqueRecord({
    Model,
    schoolId: user.schoolId,
    name: payload.name,
    code: payload.code,
    label: definition.singularLabel,
    excludeRecordId: recordId,
  });

  payload.updatedBy = user.id;
  payload.deactivatedAt =
    payload.status === "inactive" ? currentRecord.deactivatedAt ?? new Date() : null;
  payload.deactivatedBy =
    payload.status === "inactive"
      ? currentRecord.deactivatedBy ?? user.id
      : null;

  const updatedRecord = await Model.findOneAndUpdate(
    {
      _id: recordId,
      schoolId: user.schoolId,
    },
    payload,
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedRecord) {
    throw new ApiError(404, `${definition.singularLabel} record not found.`);
  }

  await updateCurrentAcademicYear({
    Model,
    schoolId: user.schoolId,
    recordId,
    metadata: payload.metadata,
  });

  return serializeMasterSetupRecord(updatedRecord, definition);
};

export const updateMasterRecordStatus = async ({
  masterKey,
  recordId,
  input,
  user,
}) => {
  const { definition, Model } = getMasterContext(masterKey);
  const nextStatus = MASTER_STATUS_VALUES.includes(input.status)
    ? input.status
    : "active";

  const updatedRecord = await Model.findOneAndUpdate(
    {
      _id: recordId,
      schoolId: user.schoolId,
    },
    {
      status: nextStatus,
      updatedBy: user.id,
      deactivatedAt: nextStatus === "inactive" ? new Date() : null,
      deactivatedBy: nextStatus === "inactive" ? user.id : null,
    },
    {
      new: true,
      runValidators: true,
    },
  ).lean();

  if (!updatedRecord) {
    throw new ApiError(404, `${definition.singularLabel} record not found.`);
  }

  return serializeMasterSetupRecord(updatedRecord, definition);
};

export const deactivateMasterRecord = async ({ masterKey, recordId, user }) =>
  updateMasterRecordStatus({
    masterKey,
    recordId,
    user,
    input: {
      status: "inactive",
    },
  });
