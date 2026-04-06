import { useEffect } from "react";
import {
  Alert,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import PageHero from "../../components/common/PageHero";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import {
  fetchTeacherTimetableView,
  setTeacherTimetableFilters,
} from "../../features/timetable/timetableSlice";
import TimetableFiltersBar, {
  createDayFilter,
  createStatusFilter,
} from "../../features/timetable/components/TimetableFiltersBar";
import WeeklyTimetableGrid from "../../features/timetable/components/WeeklyTimetableGrid";

const TeacherTimetablePage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { data, status, error, filters } = useAppSelector(
    (state) => state.timetable.teacherView,
  );
  const isSelfView = user?.role === "staff";

  useEffect(() => {
    dispatch(fetchTeacherTimetableView({ selfOnly: isSelfView }));
  }, [
    dispatch,
    filters.academicYear,
    filters.className,
    filters.section,
    filters.teacherName,
    filters.teacherEmployeeCode,
    filters.dayOfWeek,
    filters.status,
    isSelfView,
  ]);

  const handleReset = () => {
    dispatch(
      setTeacherTimetableFilters({
        academicYear: "",
        className: "",
        section: "",
        teacherName: "",
        teacherEmployeeCode: "",
        dayOfWeek: "",
        status: "active",
      }),
    );
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={isSelfView ? "Assigned schedule" : "Teacher view"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <TimetableFiltersBar
        title="Teacher timetable filters"
        description="Refine weekly schedules by academic year, class, section, day, or teacher identity."
        onReset={handleReset}
        filters={[
          {
            key: "academicYear",
            label: "Academic Year",
            value: filters.academicYear,
            onChange: (value) => dispatch(setTeacherTimetableFilters({ academicYear: value })),
          },
          {
            key: "className",
            label: "Class",
            value: filters.className,
            onChange: (value) => dispatch(setTeacherTimetableFilters({ className: value })),
          },
          {
            key: "section",
            label: "Section",
            value: filters.section,
            onChange: (value) => dispatch(setTeacherTimetableFilters({ section: value })),
            sx: { maxWidth: { xs: "100%", md: 160 } },
          },
          ...(isSelfView
            ? []
            : [
                {
                  key: "teacherName",
                  label: "Teacher Name",
                  value: filters.teacherName,
                  onChange: (value) =>
                    dispatch(setTeacherTimetableFilters({ teacherName: value })),
                },
                {
                  key: "teacherEmployeeCode",
                  label: "Employee Code",
                  value: filters.teacherEmployeeCode,
                  onChange: (value) =>
                    dispatch(
                      setTeacherTimetableFilters({ teacherEmployeeCode: value }),
                    ),
                  sx: { maxWidth: { xs: "100%", md: 180 } },
                },
              ]),
          createDayFilter(filters.dayOfWeek, (value) =>
            dispatch(setTeacherTimetableFilters({ dayOfWeek: value })),
          ),
          createStatusFilter(filters.status, (value) =>
            dispatch(setTeacherTimetableFilters({ status: value })),
          ),
        ]}
      />

      {(data?.schedules ?? []).map((schedule) => (
        <Paper key={schedule.teacherKey} sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: "column", lg: "row" }}
              spacing={1.5}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", lg: "center" }}
            >
              <Stack spacing={0.5}>
                <Typography variant="h6">{schedule.teacherName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {schedule.teacherEmployeeCode || "No employee code mapped"}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip label={`${schedule.slotCount} slots`} variant="outlined" />
                <Chip label={`${schedule.classCount} classes`} variant="outlined" />
              </Stack>
            </Stack>

            <WeeklyTimetableGrid
              weeklySchedule={schedule.weeklySchedule}
              emptyState="No timetable slots are assigned to this teacher for the selected filters."
            />
          </Stack>
        </Paper>
      ))}

      {status === "loading" && !(data?.schedules?.length > 0) ? (
        <Paper sx={{ p: 3, borderRadius: 4 }}>
          <Typography variant="body2" color="text.secondary">
            Loading teacher timetable...
          </Typography>
        </Paper>
      ) : null}

      {status === "succeeded" && (data?.schedules?.length ?? 0) === 0 ? (
        <Paper sx={{ p: 3, borderRadius: 4 }}>
          <Typography variant="body2" color="text.secondary">
            No teacher timetable records match the selected filters yet.
          </Typography>
        </Paper>
      ) : null}
    </Stack>
  );
};

export default TeacherTimetablePage;
