import { DAY_OF_WEEK_VALUES, getDayLabel } from "../constants/timetable.js";

const buildWeeklySchedule = (slots = []) =>
  DAY_OF_WEEK_VALUES.reduce((schedule, dayOfWeek) => {
    schedule[dayOfWeek] = slots
      .filter((slot) => slot.dayOfWeek === dayOfWeek)
      .sort((left, right) => {
        if (left.periodOrder !== right.periodOrder) {
          return left.periodOrder - right.periodOrder;
        }

        return `${left.startTime}`.localeCompare(`${right.startTime}`);
      });

    return schedule;
  }, {});

const uniqueBy = (items, keyBuilder) => {
  const seen = new Set();

  return items.filter((item) => {
    const key = keyBuilder(item);

    if (!key || seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

export const serializePeriodMaster = (period) => {
  const normalizedRecord = JSON.parse(JSON.stringify(period));
  const { _id, __v, ...rest } = normalizedRecord;

  return {
    id: _id,
    title: rest.periodName,
    summary: `${rest.academicYear} | ${rest.startTime} - ${rest.endTime}`,
    applicableDayLabels: (rest.applicableDays ?? []).map(getDayLabel),
    ...rest,
  };
};

export const serializeClassTimetable = (timetable) => {
  const normalizedRecord = JSON.parse(JSON.stringify(timetable));
  const { _id, __v, weeklySlots = [], ...rest } = normalizedRecord;
  const weeklySchedule = buildWeeklySchedule(weeklySlots);
  const teacherDirectory = uniqueBy(
    weeklySlots.filter((slot) => !slot.isBreak && (slot.teacherEmployeeCode || slot.teacherName)),
    (slot) => slot.teacherEmployeeCode || slot.teacherName?.toLowerCase(),
  ).map((slot) => ({
    teacherName: slot.teacherName,
    teacherEmployeeCode: slot.teacherEmployeeCode,
  }));
  const subjectDirectory = uniqueBy(
    weeklySlots.filter((slot) => !slot.isBreak && slot.subjectName),
    (slot) => slot.subjectCode || slot.subjectName?.toLowerCase(),
  ).map((slot) => ({
    subjectName: slot.subjectName,
    subjectCode: slot.subjectCode,
  }));
  const instructionSlots = weeklySlots.filter((slot) => !slot.isBreak).length;
  const breakSlots = weeklySlots.filter((slot) => slot.isBreak).length;

  return {
    id: _id,
    title: `${rest.className} - ${rest.section}`,
    summary: `${rest.academicYear} | ${instructionSlots} instruction slots`,
    weeklySlots,
    weeklySchedule,
    teacherDirectory,
    subjectDirectory,
    instructionSlots,
    breakSlots,
    ...rest,
  };
};

export const serializeTeacherSchedule = ({ teacherKey, teacher, slots = [] }) => {
  const weeklySchedule = buildWeeklySchedule(slots);
  const classes = uniqueBy(
    slots,
    (slot) => `${slot.className}|${slot.section}`,
  ).map((slot) => ({
    className: slot.className,
    section: slot.section,
    academicYear: slot.academicYear,
  }));

  return {
    teacherKey,
    teacherName: teacher.teacherName,
    teacherEmployeeCode: teacher.teacherEmployeeCode,
    slotCount: slots.length,
    classCount: classes.length,
    classes,
    weeklySchedule,
    slots,
  };
};
