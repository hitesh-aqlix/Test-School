import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  Chip,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import WeeklyTimetableGrid from "../../features/timetable/components/WeeklyTimetableGrid";
import {
  clearSelectedClassTimetable,
  fetchClassTimetableById,
} from "../../features/timetable/timetableSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const ClassTimetableDetailPage = ({ page }) => {
  const { timetableId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const { selectedRecord, detailStatus, error } = useAppSelector(
    (state) => state.timetable.classTimetables,
  );

  useEffect(() => {
    dispatch(fetchClassTimetableById(timetableId));

    return () => {
      dispatch(clearSelectedClassTimetable());
    };
  }, [dispatch, timetableId]);

  if (
    detailStatus === "loading" ||
    (selectedRecord?.id !== timetableId && detailStatus !== "failed")
  ) {
    return <FullScreenLoader message="Loading class timetable..." />;
  }

  const record = selectedRecord?.id === timetableId ? selectedRecord : null;

  if (!record) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title="Class Timetable"
          subtitle="The requested class timetable could not be loaded."
          chipLabel="Unavailable"
        />
        {error ? <Alert severity="error">{error}</Alert> : null}
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={`${record.className} (${record.section})`}
        subtitle="Review the weekly timetable grid, teacher coverage, and schedule metadata."
        chipLabel={record.academicYear}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={record.status} variant="outlined" />
            <Chip label={`${record.instructionSlots} instruction slots`} variant="outlined" />
            <Chip label={`${record.teacherDirectory?.length ?? 0} teachers`} variant="outlined" />
          </Stack>
          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
            <Button variant="outlined" onClick={() => navigate(`${page.basePath}/class`)}>
              Back to list
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate(`${page.basePath}/class/${record.id}/edit`)}
            >
              Edit
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        <Tabs value={activeTab} onChange={(_event, value) => setActiveTab(value)}>
          <Tab label="Weekly View" />
          <Tab label="Summary" />
          <Tab label="Audit" />
        </Tabs>
      </Paper>

      {activeTab === 0 ? (
        <WeeklyTimetableGrid
          weeklySchedule={record.weeklySchedule}
          emptyState="No weekly slots are available for this timetable."
        />
      ) : null}

      {activeTab === 1 ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={1.25}>
            <Typography variant="h6">Schedule Summary</Typography>
            <Typography variant="body2" color="text.secondary">
              Effective from {record.effectiveFrom?.slice?.(0, 10)} to {record.effectiveTo?.slice?.(0, 10) || "open ended"}.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Teachers: {record.teacherDirectory?.map((teacher) => teacher.teacherName).join(", ") || "No teachers mapped"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Subjects: {record.subjectDirectory?.map((subject) => subject.subjectName).join(", ") || "No subjects mapped"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {record.notes || "No timetable notes have been added."}
            </Typography>
          </Stack>
        </Paper>
      ) : null}

      {activeTab === 2 ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={1}>
            <Typography variant="h6">Audit Trail</Typography>
            <Typography variant="body2" color="text.secondary">
              Created: {record.createdAt ? new Date(record.createdAt).toLocaleString() : "Not available"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Updated: {record.updatedAt ? new Date(record.updatedAt).toLocaleString() : "Not available"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Deactivated: {record.deactivatedAt ? new Date(record.deactivatedAt).toLocaleString() : "Active"}
            </Typography>
          </Stack>
        </Paper>
      ) : null}
    </Stack>
  );
};

export default ClassTimetableDetailPage;
