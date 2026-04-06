import { useEffect } from "react";
import {
  Alert,
  Chip,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import PageHero from "../../components/common/PageHero";
import FormTextField from "../../components/forms/FormTextField";
import AttendanceHistoryPanel from "../../features/attendance/components/AttendanceHistoryPanel";
import {
  buildYearOptions,
  monthOptions,
} from "../../features/attendance/attendanceHelpers";
import {
  fetchMyStudentAttendance,
  setSelfStudentAttendanceFilters,
} from "../../features/attendance/attendanceSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const StudentSelfAttendancePage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { data, status, error, filters } = useAppSelector(
    (state) => state.attendance.selfStudentAttendance,
  );

  useEffect(() => {
    dispatch(fetchMyStudentAttendance());
  }, [dispatch, filters.month, filters.year]);

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={data?.student?.admissionNumber ?? "Self-service"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
        >
          <Stack spacing={0.75}>
            <Typography variant="h6">
              {data?.student?.studentName ?? "Attendance overview"}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {data?.student?.className ? (
                <Chip label={`Class ${data.student.className} (${data.student.section})`} />
              ) : null}
              {data?.student?.rollNumber ? (
                <Chip label={`Roll no: ${data.student.rollNumber}`} variant="outlined" />
              ) : null}
            </Stack>
          </Stack>

          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
            <FormTextField
              select
              label="Month"
              value={filters.month}
              onChange={(event) =>
                dispatch(
                  setSelfStudentAttendanceFilters({
                    month: Number(event.target.value),
                  }),
                )
              }
              sx={{ minWidth: 160 }}
            >
              {monthOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              select
              label="Year"
              value={filters.year}
              onChange={(event) =>
                dispatch(
                  setSelfStudentAttendanceFilters({
                    year: Number(event.target.value),
                  }),
                )
              }
              sx={{ minWidth: 120 }}
            >
              {buildYearOptions(filters.year).map((year) => (
                <MenuItem key={year} value={year}>
                  {year}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>
        </Stack>
      </Paper>

      {status === "succeeded" && data ? (
        <AttendanceHistoryPanel data={data} entityType="student" />
      ) : (
        <Paper sx={{ p: 3, borderRadius: 4 }}>
          <Typography variant="body2" color="text.secondary">
            {status === "loading"
              ? "Loading your attendance history..."
              : "Attendance history is not available yet."}
          </Typography>
        </Paper>
      )}
    </Stack>
  );
};

export default StudentSelfAttendancePage;
