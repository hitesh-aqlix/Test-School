import { formatDate, formatDateTime } from "../../utils/formatting";

export const defaultAcademicFilters = {
  search: "",
  status: "active",
  academicYear: "",
  className: "",
  section: "",
  startDate: "",
  endDate: "",
};

export const defaultAcademicCalendarFilters = {
  academicYear: "",
  className: "",
  section: "",
  startDate: "",
  endDate: "",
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

export const createInitialAcademicFormValues = (definition) => {
  const initialValues = {
    status: "active",
  };

  return getFieldsFromDefinition(definition).reduce(
    (values, field) =>
      updateNestedValue(values, field.path, getDefaultFieldValue(field)),
    initialValues,
  );
};

export const mapAcademicRecordToFormValues = (definition, record) => {
  const initialValues = createInitialAcademicFormValues(definition);

  return getFieldsFromDefinition(definition).reduce((values, field) => {
    const fieldValue = getValueByPath(record, field.path);

    if (field.type === "array") {
      return updateNestedValue(
        values,
        field.path,
        Array.isArray(fieldValue) ? fieldValue.join(", ") : "",
      );
    }

    if (field.type === "switch") {
      return updateNestedValue(values, field.path, Boolean(fieldValue));
    }

    return updateNestedValue(
      values,
      field.path,
      fieldValue ?? getDefaultFieldValue(field),
    );
  }, {
    ...initialValues,
    status: record.status ?? "active",
  });
};

const normalizeFieldForPayload = (field, value) => {
  if (field.type === "number") {
    return value === "" || value === null ? null : Number(value);
  }

  if (field.type === "switch") {
    return Boolean(value);
  }

  if (field.type === "array") {
    return `${value ?? ""}`
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
  }

  return typeof value === "string" ? value.trim() : value ?? "";
};

export const buildAcademicPayload = (definition, values) =>
  getFieldsFromDefinition(definition).reduce(
    (payload, field) => ({
      ...payload,
      [field.path]: normalizeFieldForPayload(field, getValueByPath(values, field.path)),
    }),
    {
      status: values.status,
    },
  );

export const validateAcademicForm = (definition, values) => {
  const errors = {};

  getFieldsFromDefinition(definition).forEach((field) => {
    const value = getValueByPath(values, field.path);
    const isEmpty =
      value === undefined ||
      value === null ||
      value === "" ||
      (field.type === "array" && `${value}`.trim() === "") ||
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
    definition.key === "class-teachers" &&
    values.effectiveFrom &&
    values.effectiveTo &&
    new Date(values.effectiveFrom) > new Date(values.effectiveTo)
  ) {
    errors.effectiveTo = "Effective end date must be after the start date.";
  }

  if (
    ["academic-events", "academic-holidays"].includes(definition.key) &&
    values.startDate &&
    values.endDate &&
    new Date(values.startDate) > new Date(values.endDate)
  ) {
    errors.endDate = "End date must be after the start date.";
  }

  if (
    definition.key === "academic-events" &&
    values.audienceScope === "class-section" &&
    (!values.className || !values.section)
  ) {
    errors.section = "Class-specific events require class and section.";
  }

  if (
    definition.key === "academic-holidays" &&
    values.scope === "class-section" &&
    (!values.className || !values.section)
  ) {
    errors.section = "Class-specific holidays require class and section.";
  }

  return errors;
};

export const formatAcademicFieldValue = (field, value) => {
  if (value === undefined || value === null || value === "") {
    return "Not available";
  }

  if (field?.type === "date") {
    return formatDate(value);
  }

  if (field?.type === "boolean" || field?.type === "switch") {
    return value ? "Yes" : "No";
  }

  if (field?.type === "array") {
    return Array.isArray(value) ? value.join(", ") : value;
  }

  return value;
};

export const buildAcademicSummary = (definition, record) => {
  const summaryItems = (definition.summaryFields ?? [])
    .map((field) => {
      const value = getValueByPath(record, field.path);

      if (value === undefined || value === null || value === "") {
        return null;
      }

      return `${field.label}: ${formatAcademicFieldValue(field, value)}`;
    })
    .filter(Boolean);

  if (summaryItems.length > 0) {
    return summaryItems.join(" | ");
  }

  return "Additional academic configuration details are not available.";
};

export const formatAcademicTimelineRange = (startDate, endDate) => {
  if (!startDate && !endDate) {
    return "Dates not available";
  }

  if (!endDate || startDate === endDate) {
    return formatDate(startDate);
  }

  return `${formatDate(startDate)} - ${formatDate(endDate)}`;
};

export const formatAcademicAuditTimestamp = (value) =>
  formatDateTime(value, "Not available");

