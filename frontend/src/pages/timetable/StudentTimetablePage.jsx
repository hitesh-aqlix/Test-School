import { useEffect } from "react";
import {
  Alert,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import PageHero from "../../components/common/PageHero";
import WeeklyTimetableGrid from "../../features/timetable/components/WeeklyTimetableGrid";
import {
  fetchStudentTimetableView,
} from "../../features/timetable/timetableSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const StudentTimetablePage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.timetable.studentView);

  useEffect(() => {
    dispatch(fetchStudentTimetableView());
  }, [dispatch]);

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={data?.student?.admissionNumber || "Self-service"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
        >
          <Stack spacing={0.5}>
            <Typography variant="h6">
              {data?.student?.studentName || "My Class Timetable"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {data?.student?.className
                ? `${data.student.className} (${data.student.section})`
                : "Your class mapping is not available yet."}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {data?.student?.admissionNumber ? (
              <Chip label={`Admission ${data.student.admissionNumber}`} variant="outlined" />
            ) : null}
            {data?.timetable?.academicYear ? (
              <Chip label={data.timetable.academicYear} variant="outlined" />
            ) : null}
          </Stack>
        </Stack>
      </Paper>

      <WeeklyTimetableGrid
        weeklySchedule={data?.timetable?.weeklySchedule ?? {}}
        emptyState={
          status === "loading"
            ? "Loading your timetable..."
            : "Your class timetable has not been published yet."
        }
      />
    </Stack>
  );
};

export default StudentTimetablePage;
