import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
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
  fetchStudentAttendanceHistory,
  setStudentHistoryFilters,
} from "../../features/attendance/attendanceSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const StudentAttendanceHistoryPage = ({ page }) => {
  const { studentId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { data, status, error, filters } = useAppSelector(
    (state) => state.attendance.studentHistory,
  );

  useEffect(() => {
    if (studentId) {
      dispatch(fetchStudentAttendanceHistory(studentId));
    }
  }, [dispatch, filters.month, filters.year, studentId]);

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={data?.student?.studentName ?? "Student Attendance History"}
        subtitle="Review the monthly attendance structure and recent records for the selected student."
        chipLabel={data?.student?.admissionNumber ?? "Attendance history"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      {data?.student ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", lg: "center" }}
          >
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label={`Class ${data.student.className} (${data.student.section})`} />
              <Chip label={`Roll no: ${data.student.rollNumber}`} variant="outlined" />
            </Stack>
            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              <FormTextField
                select
                label="Month"
                value={filters.month}
                onChange={(event) =>
                  dispatch(
                    setStudentHistoryFilters({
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
                    setStudentHistoryFilters({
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
              <Button variant="text" onClick={() => navigate(`${page.basePath}/reports`)}>
                Back to reports
              </Button>
            </Stack>
          </Stack>
        </Paper>
      ) : null}

      {status === "succeeded" && data ? (
        <AttendanceHistoryPanel data={data} entityType="student" />
      ) : (
        <Paper sx={{ p: 3, borderRadius: 4 }}>
          <Typography variant="body2" color="text.secondary">
            {status === "loading"
              ? "Loading attendance history..."
              : "No attendance history is available for this student yet."}
          </Typography>
        </Paper>
      )}
    </Stack>
  );
};

export default StudentAttendanceHistoryPage;
