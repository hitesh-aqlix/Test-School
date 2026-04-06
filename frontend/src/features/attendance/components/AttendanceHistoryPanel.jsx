import { Paper, Stack, Typography } from "@mui/material";

import AppDataTable from "../../../components/tables/AppDataTable";
import { formatAttendanceDateLabel } from "../attendanceHelpers";
import AttendanceMonthlyGrid from "./AttendanceMonthlyGrid";
import AttendanceStatusChip from "./AttendanceStatusChip";
import AttendanceSummaryCards from "./AttendanceSummaryCards";

const AttendanceHistoryPanel = ({ data, entityType = "student" }) => {
  const summary = data?.summary ?? {};
  const cards = [
    {
      title: "Attendance Rate",
      value: `${summary.attendanceRate ?? 0}%`,
      context: "Based on marked records in the selected month.",
    },
    {
      title: "Present",
      value: summary.present ?? 0,
      context: "Marked as present for the selected month.",
    },
    {
      title: "Absent",
      value: summary.absent ?? 0,
      context: "Marked as absent for the selected month.",
    },
    {
      title: "Late / Exceptions",
      value:
        (summary.late ?? 0) +
        (summary.excused ?? 0) +
        (summary.halfDay ?? 0) +
        (summary.leave ?? 0),
      context: "All non-standard attendance outcomes in the selected month.",
    },
  ];

  const columns = [
    {
      key: "attendanceDate",
      label: "Date",
      render: (value) => formatAttendanceDateLabel(value),
    },
    {
      key: entityType === "student" ? "className" : "department",
      label: entityType === "student" ? "Class / Section" : "Department",
      render: (_value, row) =>
        entityType === "student"
          ? `${row.className} ${row.section ? `(${row.section})` : ""}`
          : row.department || "No department",
    },
    {
      key: "attendanceStatus",
      label: "Status",
      render: (value) => <AttendanceStatusChip value={value} />,
    },
    {
      key: "remarks",
      label: "Remarks",
      render: (value) => value || "No remarks",
    },
  ];

  return (
    <Stack spacing={3}>
      <AttendanceSummaryCards cards={cards} />

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Monthly Attendance View</Typography>
          <Typography variant="body2" color="text.secondary">
            This structure is ready for future calendar and visual reporting enhancements while already surfacing every day-level attendance state.
          </Typography>
          <AttendanceMonthlyGrid items={data?.monthlyView ?? []} />
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Recent Attendance Records</Typography>
          <AppDataTable
            columns={columns}
            rows={data?.recentRecords ?? []}
            emptyState="No attendance history is available for the selected period."
          />
        </Stack>
      </Paper>
    </Stack>
  );
};

export default AttendanceHistoryPanel;
