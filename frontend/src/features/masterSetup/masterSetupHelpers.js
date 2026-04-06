import { formatDate, formatDateTime } from "../../utils/formatting";

export const defaultMasterFilters = {
  search: "",
  status: "active",
};

const getDefaultFieldValue = (field) => {
  if (field.type === "switch") {
    return false;
  }

  return "";
};

const getFieldsFromDefinition = (definition) =>
  definition.sections.flatMap((section) => section.fields);

export const getValueByPath = (source, path) =>
  path.split(".").reduce((value, segment) => value?.[segment], source);

export const updateNestedValue = (source, path, value) => {
  const next = structuredClone(source);
  const segments = path.split(".");
  let cursor = next;

  segments.slice(0, -1).forEach((segment) => {
    if (!cursor[segment] || typeof cursor[segment] !== "object") {
      cursor[segment] = {};
    }

    cursor = cursor[segment];
  });

  cursor[segments.at(-1)] = value;
  return next;
};

export const createInitialMasterFormValues = (definition) => {
  const initialValues = {
    name: "",
    code: "",
    shortName: "",
    description: "",
    status: "active",
    sortOrder: "",
    metadata: {},
  };

  return getFieldsFromDefinition(definition).reduce(
    (values, field) => updateNestedValue(values, field.path, getDefaultFieldValue(field)),
    initialValues,
  );
};

export const mapMasterRecordToFormValues = (definition, record) => {
  const initialValues = createInitialMasterFormValues(definition);

  return getFieldsFromDefinition(definition).reduce((values, field) => {
    const fieldValue = getValueByPath(record, field.path);

    return updateNestedValue(
      values,
      field.path,
      fieldValue ?? getDefaultFieldValue(field),
    );
  }, {
    ...initialValues,
    name: record.name ?? "",
    code: record.code ?? "",
    shortName: record.shortName ?? "",
    description: record.description ?? "",
    status: record.status ?? "active",
    sortOrder: record.sortOrder ?? "",
  });
};

const normalizeFieldForPayload = (field, value) => {
  if (field.type === "number") {
    return value === "" || value === null ? null : Number(value);
  }

  if (field.type === "switch") {
    return Boolean(value);
  }

  return typeof value === "string" ? value.trim() : value ?? "";
};

export const buildMasterPayload = (definition, values) => {
  const payload = {
    name: values.name.trim(),
    code: values.code.trim(),
    shortName: values.shortName.trim(),
    description: values.description.trim(),
    status: values.status,
    sortOrder: values.sortOrder === "" ? 0 : Number(values.sortOrder),
    metadata: {},
  };

  getFieldsFromDefinition(definition)
    .filter((field) => field.path.startsWith("metadata."))
    .forEach((field) => {
      const value = getValueByPath(values, field.path);
      const metadataKey = field.path.replace("metadata.", "");

      payload.metadata[metadataKey] = normalizeFieldForPayload(field, value);
    });

  return payload;
};

export const validateMasterForm = (definition, values) => {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = `${definition.singularLabel} name is required.`;
  }

  getFieldsFromDefinition(definition).forEach((field) => {
    const value = getValueByPath(values, field.path);
    const isEmpty =
      value === undefined ||
      value === null ||
      value === "" ||
      (field.type === "switch" && value === false);

    if (field.required && isEmpty) {
      errors[field.path] = `${field.label} is required.`;
      return;
    }

    if (field.type === "number" && value !== "" && value !== null && value !== undefined) {
      if (Number.isNaN(Number(value))) {
        errors[field.path] = `${field.label} must be a number.`;
      }
    }

    if (field.type === "date" && value) {
      const dateValue = new Date(value);

      if (Number.isNaN(dateValue.getTime())) {
        errors[field.path] = `${field.label} must be a valid date.`;
      }
    }
  });

  if (
    definition.key === "academic-years" &&
    values.metadata.startDate &&
    values.metadata.endDate
  ) {
    const startDate = new Date(values.metadata.startDate);
    const endDate = new Date(values.metadata.endDate);

    if (
      !Number.isNaN(startDate.getTime()) &&
      !Number.isNaN(endDate.getTime()) &&
      startDate > endDate
    ) {
      errors["metadata.endDate"] =
        "Academic year end date must be after the start date.";
    }
  }

  return errors;
};

export const formatMasterFieldValue = (field, value) => {
  if (value === undefined || value === null || value === "") {
    return "Not available";
  }

  if (field?.type === "date") {
    return formatDate(value);
  }

  if (field?.type === "boolean" || field?.type === "switch") {
    return value ? "Yes" : "No";
  }

  return value;
};

export const buildMasterSummary = (definition, record) => {
  const summaryItems = (definition.summaryFields ?? [])
    .map((field) => {
      const value = getValueByPath(record, field.path);

      if (value === undefined || value === null || value === "") {
        return null;
      }

      return `${field.label}: ${formatMasterFieldValue(field, value)}`;
    })
    .filter(Boolean);

  if (summaryItems.length > 0) {
    return summaryItems.join(" | ");
  }

  if (record.description) {
    return record.description;
  }

  return "Additional configuration details are not available.";
};

export const formatAuditTimestamp = (value) =>
  formatDateTime(value, "Not available");
