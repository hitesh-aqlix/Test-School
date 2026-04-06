import {
  Box,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import {
  dayOptions,
  dayLabelMap,
} from "../../../constants/timetable/timetableConstants";

const getColumnSlots = (weeklySchedule = {}) => {
  const slotMap = new Map();

  dayOptions.forEach((day) => {
    (weeklySchedule[day.value] ?? []).forEach((slot) => {
      const slotKey = `${slot.periodOrder}-${slot.startTime}-${slot.endTime}`;

      if (!slotMap.has(slotKey)) {
        slotMap.set(slotKey, {
          slotKey,
          periodOrder: slot.periodOrder,
          periodName: slot.periodName,
          startTime: slot.startTime,
          endTime: slot.endTime,
        });
      }
    });
  });

  return Array.from(slotMap.values()).sort((left, right) => {
    if (left.periodOrder !== right.periodOrder) {
      return left.periodOrder - right.periodOrder;
    }

    return left.startTime.localeCompare(right.startTime);
  });
};

const renderCellContent = (slot) => {
  if (!slot) {
    return (
      <Typography variant="body2" color="text.secondary">
        Unscheduled
      </Typography>
    );
  }

  return (
    <Stack spacing={0.75}>
      <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
        <Typography variant="subtitle2">
          {slot.isBreak ? slot.periodName : slot.subjectName || slot.periodName}
        </Typography>
        {slot.isBreak ? (
          <Chip size="small" label="Break" color="warning" variant="outlined" />
        ) : null}
      </Stack>
      <Typography variant="caption" color="text.secondary">
        {slot.startTime} - {slot.endTime}
      </Typography>
      {!slot.isBreak && slot.teacherName ? (
        <Typography variant="body2" color="text.secondary">
          {slot.teacherName}
          {slot.teacherEmployeeCode ? ` (${slot.teacherEmployeeCode})` : ""}
        </Typography>
      ) : null}
      {!slot.isBreak && slot.className ? (
        <Typography variant="body2" color="text.secondary">
          {slot.className} ({slot.section})
        </Typography>
      ) : null}
      {slot.roomLabel ? (
        <Typography variant="caption" color="text.secondary">
          Room: {slot.roomLabel}
        </Typography>
      ) : null}
    </Stack>
  );
};

const WeeklyTimetableGrid = ({
  weeklySchedule = {},
  emptyState = "No timetable slots are available for this view yet.",
}) => {
  const columns = getColumnSlots(weeklySchedule);

  if (columns.length === 0) {
    return (
      <Paper sx={{ p: 3, borderRadius: 4 }}>
        <Typography variant="body2" color="text.secondary">
          {emptyState}
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
      <Box sx={{ overflowX: "auto" }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ minWidth: 170 }}>Day</TableCell>
              {columns.map((column) => (
                <TableCell key={column.slotKey} sx={{ minWidth: 190 }}>
                  <Stack spacing={0.25}>
                    <Typography variant="subtitle2">{column.periodName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Period {column.periodOrder} | {column.startTime} - {column.endTime}
                    </Typography>
                  </Stack>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {dayOptions.map((day) => (
              <TableRow key={day.value} hover>
                <TableCell>
                  <Typography variant="subtitle2">{dayLabelMap[day.value]}</Typography>
                </TableCell>
                {columns.map((column) => {
                  const slot = (weeklySchedule[day.value] ?? []).find(
                    (entry) =>
                      entry.periodOrder === column.periodOrder &&
                      entry.startTime === column.startTime &&
                      entry.endTime === column.endTime,
                  );

                  return (
                    <TableCell key={`${day.value}-${column.slotKey}`}>
                      {renderCellContent(slot)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Paper>
  );
};

export const DaySlotList = ({ dayOfWeek, slots = [] }) => (
  <Stack spacing={1.25}>
    {(slots ?? []).map((slot) => (
      <Paper key={slot.id ?? `${dayOfWeek}-${slot.periodOrder}`} sx={{ p: 2, borderRadius: 3 }}>
        {renderCellContent(slot)}
      </Paper>
    ))}
  </Stack>
);

export const DayHeading = ({ dayOfWeek, count }) => (
  <Stack direction="row" spacing={1} alignItems="center">
    <Typography variant="h6">{dayLabelMap[dayOfWeek] ?? dayOfWeek}</Typography>
    <Chip size="small" label={`${count} slots`} variant="outlined" />
  </Stack>
);

export default WeeklyTimetableGrid;
