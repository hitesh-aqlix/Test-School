const normalizeObjectId = (value) => {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (value._id) {
    return value._id.toString();
  }

  return value.toString ? value.toString() : null;
};

export const serializeMasterSetupRecord = (record, definition) => {
  const source = record.toObject ? record.toObject() : record;

  return {
    id: source._id.toString(),
    masterKey: definition.key,
    masterLabel: definition.singularLabel,
    schoolId: source.schoolId,
    name: source.name,
    code: source.code ?? "",
    shortName: source.shortName ?? "",
    description: source.description ?? "",
    status: source.status,
    sortOrder: source.sortOrder ?? 0,
    metadata: source.metadata ?? {},
    createdBy: normalizeObjectId(source.createdBy),
    updatedBy: normalizeObjectId(source.updatedBy),
    deactivatedAt: source.deactivatedAt,
    deactivatedBy: normalizeObjectId(source.deactivatedBy),
    createdAt: source.createdAt,
    updatedAt: source.updatedAt,
  };
};
