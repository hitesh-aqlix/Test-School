const formatSummaryValue = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (Array.isArray(value)) {
    return value.filter(Boolean).join(", ");
  }

  return value;
};

export const serializeAcademicRecord = (record, definition) => {
  const normalizedRecord = JSON.parse(JSON.stringify(record));
  const { _id, __v, ...rest } = normalizedRecord;
  const summary = (definition.summaryFields ?? [])
    .map((item) => {
      const value = formatSummaryValue(rest[item.field]);

      if (!value) {
        return null;
      }

      return `${item.label}: ${value}`;
    })
    .filter(Boolean)
    .join(" | ");

  return {
    id: _id,
    entityKey: definition.key,
    entityLabel: definition.singularLabel,
    title: rest[definition.titleField] || definition.singularLabel,
    summary,
    ...rest,
  };
};

