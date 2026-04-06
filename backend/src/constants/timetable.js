export const TIMETABLE_STATUS_VALUES = ["active", "inactive"];

export const DAY_OF_WEEK_VALUES = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export const DAY_OF_WEEK_LABELS = Object.freeze({
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
});

export const getDayLabel = (day) => DAY_OF_WEEK_LABELS[day] ?? day;
