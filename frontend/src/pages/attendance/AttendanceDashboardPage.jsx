import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import PageHero from "../../components/common/PageHero";
import AppDataTable from "../../components/tables/AppDataTable";
import FormTextField from "../../components/forms/FormTextField";
import AttendanceSummaryCards from "../../features/attendance/components/AttendanceSummaryCards";
import AttendanceStatusChip from "../../features/attendance/components/AttendanceStatusChip";
import {
  fetchAbsentStudents,
  fetchAttendanceSummary,
  setAbsentListFilters,
  setAttendanceDashboardFilters,
} from "../../features/attendance/attendanceSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatAttendanceDateLabel } from "../../features/attendance/attendanceHelpers";

const AttendanceDashboardPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { summary, status, error, filters } = useAppSelector(
    (state) => state.attendance.dashboard,
  );
  const absentState = useAppSelector((state) => state.attendance.absentList);

  useEffect(() => {
    dispatch(fetchAttendanceSummary());
  }, [dispatch, filters.className, filters.date, filters.section]);

  useEffect(() => {
    dispatch(
      setAbsentListFilters({
        date: filters.date,
        className: filters.className,
        section: filters.section,
      }),
    );
    dispatch(fetchAbsentStudents());
  }, [dispatch, filters.className, filters.date, filters.section]);

  const summaryCards = [
    {
      title: "Students Present",
      value: summary?.studentSummary?.present ?? 0,
      context: `${summary?.studentSummary?.totalMarked ?? 0} marked of ${summary?.studentSummary?.totalTracked ?? 0} tracked students.`,
    },
    {
      title: "Student Exceptions",
      value:
        (summary?.studentSummary?.absent ?? 0) +
        (summary?.studentSummary?.late ?? 0) +
        (summary?.studentSummary?.leave ?? 0) +
        (summary?.studentSummary?.halfDay ?? 0),
      context: "Absent, late, leave, and half-day outcomes for the selected day.",
    },
    {
      title: "Staff Present",
      value: summary?.staffSummary?.present ?? 0,
      context: `${summary?.staffSummary?.totalMarked ?? 0} marked of ${summary?.staffSummary?.totalTracked ?? 0} tracked staff members.`,
    },
    {
      title: "Coverage Rate",
      value: `${summary?.studentSummary?.attendanceRate ?? 0}%`,
      context: "Attendance rate based on marked student records for the selected day.",
    },
  ];

  const absentColumns = [
    {
      key: "student",
      label: "Student",
      render: (_value, row) => (
        <Stack spacing={0.35}>
          <Typography variant="subtitle2">{row.studentName}</Typography>
          <Typography variant="body2" color="text.secondary">
            Admission #{row.admissionNumber}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "className",
      label: "Class",
      render: (_value, row) => `${row.className} (${row.section})`,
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

  const absentRows = (absentState.list ?? []).map((record) => ({
    ...record,
    student: record.studentName,
  }));

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={`Attendance date ${formatAttendanceDateLabel(filters.date)}`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={1.5}
            justifyContent="space-between"
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">Operational Filters</Typography>
              <Typography variant="body2" color="text.secondary">
                Refine the attendance dashboard by date or class context before moving into marking and reporting.
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              <Button
                variant="contained"
                onClick={() => navigate(`${page.basePath}/mark`)}
              >
                Mark Attendance
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate(`${page.basePath}/reports`)}
              >
                Open Reports
              </Button>
            </Stack>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Attendance Date"
              type="date"
              value={filters.date}
              onChange={(event) =>
                dispatch(
                  setAttendanceDashboardFilters({
                    date: event.target.value,
                  }),
                )
              }
              InputLabelProps={{ shrink: true }}
            />
            <FormTextField
              label="Class"
              value={filters.className}
              onChange={(event) =>
                dispatch(
                  setAttendanceDashboardFilters({
                    className: event.target.value,
                  }),
                )
              }
              placeholder="Grade 10"
            />
            <FormTextField
              label="Section"
              value={filters.section}
              onChange={(event) =>
                dispatch(
                  setAttendanceDashboardFilters({
                    section: event.target.value,
                  }),
                )
              }
              placeholder="A"
            />
            <FormTextField
              select
              label="View"
              value={filters.className || filters.section ? "class" : "school"}
              onChange={(event) => {
                if (event.target.value === "school") {
                  dispatch(
                    setAttendanceDashboardFilters({
                      className: "",
                      section: "",
                    }),
                  );
                }
              }}
              sx={{ maxWidth: { xs: "100%", md: 180 } }}
            >
              <MenuItem value="school">Whole school</MenuItem>
              <MenuItem value="class">Filtered class</MenuItem>
            </FormTextField>
          </Stack>
        </Stack>
      </Paper>

      <AttendanceSummaryCards cards={summaryCards} />

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Students Requiring Attention</Typography>
          <Typography variant="body2" color="text.secondary">
            This list surfaces all non-standard attendance outcomes for the selected date.
          </Typography>
          <AppDataTable
            columns={absentColumns}
            rows={absentRows}
            emptyState={
              status === "loading" || absentState.status === "loading"
                ? "Loading attendance exceptions..."
                : "No attendance exceptions were found for the selected filters."
            }
          />
        </Stack>
      </Paper>
    </Stack>
  );
};

export default AttendanceDashboardPage;
