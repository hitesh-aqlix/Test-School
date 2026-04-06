import {
  createEmptyWeeklySlot,
  dayLabelMap,
} from "../../constants/timetable/timetableConstants";

export const getDayLabel = (dayOfWeek) => dayLabelMap[dayOfWeek] ?? dayOfWeek;

export const validatePeriodForm = (values) => {
  const errors = {};

  if (!values.academicYear.trim()) {
    errors.academicYear = "Academic year is required.";
  }

  if (!values.periodName.trim()) {
    errors.periodName = "Period name is required.";
  }

  if (!values.orderIndex) {
    errors.orderIndex = "Period order is required.";
  }

  if (!values.startTime) {
    errors.startTime = "Start time is required.";
  }

  if (!values.endTime) {
    errors.endTime = "End time is required.";
  }

  if (values.startTime && values.endTime && values.startTime >= values.endTime) {
    errors.endTime = "End time must be later than the start time.";
  }

  return errors;
};

export const validateClassTimetableForm = (values) => {
  const errors = {};

  if (!values.academicYear.trim()) {
    errors.academicYear = "Academic year is required.";
  }

  if (!values.className.trim()) {
    errors.className = "Class name is required.";
  }

  if (!values.section.trim()) {
    errors.section = "Section is required.";
  }

  if (!values.effectiveFrom) {
    errors.effectiveFrom = "Effective from date is required.";
  }

  if (
    values.effectiveFrom &&
    values.effectiveTo &&
    values.effectiveFrom > values.effectiveTo
  ) {
    errors.effectiveTo = "Effective to date must be after the start date.";
  }

  const validSlots = values.weeklySlots.filter(
    (slot) =>
      slot.periodMaster ||
      slot.periodName ||
      slot.subjectName ||
      slot.teacherName ||
      slot.teacherEmployeeCode,
  );

  if (validSlots.length === 0) {
    errors.weeklySlots = "Add at least one timetable slot.";
  }

  validSlots.forEach((slot, index) => {
    if (!slot.dayOfWeek) {
      errors[`weeklySlots.${slot.id}.dayOfWeek`] = "Day is required.";
    }

    if (!slot.periodMaster && !slot.periodName.trim()) {
      errors[`weeklySlots.${slot.id}.periodName`] = "Period is required.";
    }

    if (!slot.periodMaster && !slot.periodOrder) {
      errors[`weeklySlots.${slot.id}.periodOrder`] = "Period order is required.";
    }

    if (!slot.periodMaster && !slot.startTime) {
      errors[`weeklySlots.${slot.id}.startTime`] = "Start time is required.";
    }

    if (!slot.periodMaster && !slot.endTime) {
      errors[`weeklySlots.${slot.id}.endTime`] = "End time is required.";
    }

    if (
      slot.startTime &&
      slot.endTime &&
      slot.startTime >= slot.endTime
    ) {
      errors[`weeklySlots.${slot.id}.endTime`] =
        "End time must be later than the start time.";
    }

    if (!slot.isBreak && !slot.subjectName.trim()) {
      errors[`weeklySlots.${slot.id}.subjectName`] =
        "Subject name is required.";
    }

    if (
      !slot.isBreak &&
      !slot.teacherName.trim() &&
      !slot.teacherEmployeeCode.trim()
    ) {
      errors[`weeklySlots.${slot.id}.teacherName`] =
        "Teacher name or employee code is required.";
    }

    if (!slot.dayOfWeek) {
      errors[`weeklySlots.${slot.id}.index`] = `Slot ${index + 1} is incomplete.`;
    }
  });

  return errors;
};

export const mapPeriodRecordToFormValues = (record) => ({
  academicYear: record.academicYear ?? "",
  periodName: record.periodName ?? "",
  periodCode: record.periodCode ?? "",
  orderIndex: record.orderIndex ?? "",
  startTime: record.startTime ?? "",
  endTime: record.endTime ?? "",
  applicableDays: record.applicableDays ?? [],
  isBreak: Boolean(record.isBreak),
  description: record.description ?? "",
  status: record.status ?? "active",
});

export const mapClassTimetableRecordToFormValues = (record) => ({
  academicYear: record.academicYear ?? "",
  className: record.className ?? "",
  section: record.section ?? "",
  effectiveFrom: record.effectiveFrom?.slice?.(0, 10) ?? "",
  effectiveTo: record.effectiveTo?.slice?.(0, 10) ?? "",
  roomLabel: record.roomLabel ?? "",
  notes: record.notes ?? "",
  status: record.status ?? "active",
  weeklySlots:
    record.weeklySlots?.map((slot) => ({
      id: slot.id ?? `${slot.dayOfWeek}-${slot.periodOrder}`,
      dayOfWeek: slot.dayOfWeek,
      periodMaster: slot.periodMaster ?? "",
      periodName: slot.periodName ?? "",
      periodCode: slot.periodCode ?? "",
      periodOrder: slot.periodOrder ?? "",
      startTime: slot.startTime ?? "",
      endTime: slot.endTime ?? "",
      subjectName: slot.subjectName ?? "",
      subjectCode: slot.subjectCode ?? "",
      teacherName: slot.teacherName ?? "",
      teacherEmployeeCode: slot.teacherEmployeeCode ?? "",
      roomLabel: slot.roomLabel ?? "",
      isBreak: Boolean(slot.isBreak),
      remarks: slot.remarks ?? "",
    })) ?? [],
});

export const buildPeriodPayload = (values) => ({
  academicYear: values.academicYear.trim(),
  periodName: values.periodName.trim(),
  periodCode: values.periodCode.trim(),
  orderIndex: Number(values.orderIndex),
  startTime: values.startTime,
  endTime: values.endTime,
  applicableDays: values.applicableDays,
  isBreak: Boolean(values.isBreak),
  description: values.description.trim(),
  status: values.status,
});

export const buildClassTimetablePayload = (values) => ({
  academicYear: values.academicYear.trim(),
  className: values.className.trim(),
  section: values.section.trim(),
  effectiveFrom: values.effectiveFrom,
  effectiveTo: values.effectiveTo || null,
  roomLabel: values.roomLabel.trim(),
  notes: values.notes.trim(),
  status: values.status,
  weeklySlots: values.weeklySlots
    .filter(
      (slot) =>
        slot.periodMaster ||
        slot.periodName ||
        slot.subjectName ||
        slot.teacherName ||
        slot.teacherEmployeeCode,
    )
    .map((slot) => ({
      dayOfWeek: slot.dayOfWeek,
      periodMaster: slot.periodMaster || undefined,
      periodName: slot.periodName.trim(),
      periodCode: slot.periodCode.trim(),
      periodOrder: slot.periodOrder ? Number(slot.periodOrder) : undefined,
      startTime: slot.startTime,
      endTime: slot.endTime,
      subjectName: slot.subjectName.trim(),
      subjectCode: slot.subjectCode.trim(),
      teacherName: slot.teacherName.trim(),
      teacherEmployeeCode: slot.teacherEmployeeCode.trim(),
      roomLabel: slot.roomLabel.trim(),
      isBreak: Boolean(slot.isBreak),
      remarks: slot.remarks.trim(),
    })),
});

export const groupSlotsByDay = (slots = []) =>
  slots.reduce((grouped, slot) => {
    grouped[slot.dayOfWeek] = grouped[slot.dayOfWeek] ?? [];
    grouped[slot.dayOfWeek].push(slot);
    grouped[slot.dayOfWeek].sort((left, right) => {
      const leftOrder = Number(left.periodOrder ?? 0);
      const rightOrder = Number(right.periodOrder ?? 0);
      return leftOrder - rightOrder;
    });
    return grouped;
  }, {});

export const addSlotForDay = (values, dayOfWeek) => ({
  ...values,
  weeklySlots: [...values.weeklySlots, createEmptyWeeklySlot(dayOfWeek)],
});
