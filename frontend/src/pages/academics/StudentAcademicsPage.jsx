import { useEffect, useMemo, useState } from "react";
import { Alert, Chip, Paper, Stack, Tab, Tabs, Typography } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import AppDataTable from "../../components/tables/AppDataTable";
import AcademicCalendarPanel from "../../features/academics/components/AcademicCalendarPanel";
import { fetchStudentAcademicView } from "../../features/academics/academicsSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const StudentAcademicsPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const { data, status, error } = useAppSelector((state) => state.academics.studentView);

  useEffect(() => {
    dispatch(fetchStudentAcademicView());
  }, [dispatch]);

  const subjectColumns = useMemo(
    () => [
      {
        key: "subject",
        label: "Subject",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="subtitle2">{row.subjectName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.subjectCode || "No code assigned"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "teacher",
        label: "Assigned Teacher",
        render: (_value, row) => row.assignedTeacherName || "Not assigned",
      },
      {
        key: "weeklyLoad",
        label: "Weekly Load",
        render: (_value, row) =>
          row.periodsPerWeek
            ? `${row.periodsPerWeek} periods${row.weeklyLoadHours ? ` | ${row.weeklyLoadHours} hrs` : ""}`
            : "Not available",
      },
    ],
    [],
  );

  const classTeacherColumns = useMemo(
    () => [
      {
        key: "teacherName",
        label: "Class Teacher",
      },
      {
        key: "designationName",
        label: "Designation",
        render: (value) => value || "Not available",
      },
      {
        key: "roomLabel",
        label: "Room",
        render: (value) => value || "Not available",
      },
      {
        key: "effectiveFrom",
        label: "Effective From",
        render: (value) => (value ? new Date(value).toLocaleDateString("en-IN") : "Not available"),
      },
    ],
    [],
  );

  if (status === "loading" && !data) {
    return <FullScreenLoader message="Loading your academics view..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={data?.classContext?.className ? `${data.classContext.className} ${data.classContext.section ? `• ${data.classContext.section}` : ""}` : "Student portal"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.25} useFlexGap flexWrap="wrap">
          <Chip label={data?.classContext?.academicYear || user.profile?.academicYear || "Academic year not mapped"} />
          <Chip
            label={
              data?.classContext?.className
                ? `${data.classContext.className}${data.classContext.section ? ` (${data.classContext.section})` : ""}`
                : "Class mapping unavailable"
            }
            variant="outlined"
          />
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        <Tabs value={activeTab} onChange={(_event, value) => setActiveTab(value)}>
          <Tab label="Subjects" />
          <Tab label="Class Teacher" />
          <Tab label="Calendar" />
        </Tabs>
      </Paper>

      {activeTab === 0 ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2}>
            <Typography variant="h6">My subjects</Typography>
            <Typography variant="body2" color="text.secondary">
              The curriculum assignments relevant to your current class and section.
            </Typography>
            <AppDataTable
              columns={subjectColumns}
              rows={data?.subjectAssignments ?? []}
              emptyState="No subject assignments are available for your current class mapping."
            />
          </Stack>
        </Paper>
      ) : null}

      {activeTab === 1 ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2}>
            <Typography variant="h6">Class teacher</Typography>
            <Typography variant="body2" color="text.secondary">
              Your current class mentor assignment and classroom ownership context.
            </Typography>
            <AppDataTable
              columns={classTeacherColumns}
              rows={data?.classTeachers ?? []}
              emptyState="No class teacher assignment is available for your current class mapping."
            />
          </Stack>
        </Paper>
      ) : null}

      {activeTab === 2 ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2}>
            <Typography variant="h6">Academic calendar</Typography>
            <Typography variant="body2" color="text.secondary">
              Events and holidays relevant to your student portal view.
            </Typography>
            <AcademicCalendarPanel
              items={data?.calendar ?? []}
              emptyState="No academic events or holidays are available for your current view."
            />
          </Stack>
        </Paper>
      ) : null}
    </Stack>
  );
};

export default StudentAcademicsPage;

