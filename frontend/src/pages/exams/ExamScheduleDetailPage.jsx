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
import AppDataTable from "../../components/tables/AppDataTable";
import {
  clearSelectedExamSchedule,
  fetchExamScheduleById,
} from "../../features/exams/examsSlice";
import ExamStatusChip from "../../features/exams/components/ExamStatusChip";
import { formatDate } from "../../utils/formatting";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const ExamScheduleDetailPage = ({ page }) => {
  const { scheduleId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const { selectedRecord, detailStatus, error } = useAppSelector(
    (state) => state.exams.schedules,
  );

  useEffect(() => {
    dispatch(fetchExamScheduleById(scheduleId));

    return () => {
      dispatch(clearSelectedExamSchedule());
    };
  }, [dispatch, scheduleId]);

  if (
    detailStatus === "loading" ||
    (selectedRecord?.id !== scheduleId && detailStatus !== "failed")
  ) {
    return <FullScreenLoader message="Loading exam schedule..." />;
  }

  const record = selectedRecord?.id === scheduleId ? selectedRecord : null;

  if (!record) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title="Exam Schedule"
          subtitle="The requested exam schedule could not be loaded."
          chipLabel="Unavailable"
        />
        {error ? <Alert severity="error">{error}</Alert> : null}
      </Stack>
    );
  }

  const subjectColumns = [
    {
      key: "subject",
      label: "Subject",
      render: (_value, row) => (
        <Stack spacing={0.35}>
          <Typography variant="subtitle2">{row.subjectName}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.subjectCode || "No code"}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "examDate",
      label: "Exam Slot",
      render: (_value, row) => (
        <Stack spacing={0.35}>
          <Typography variant="body2">{formatDate(row.examDate)}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.startTime || "NA"} - {row.endTime || "NA"}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "marks",
      label: "Marks",
      render: (_value, row) => (
        <Typography variant="body2">
          {row.maxMarks} max | Pass {row.passMarks}
        </Typography>
      ),
    },
    {
      key: "teacher",
      label: "Teacher",
      render: (_value, row) => (
        <Stack spacing={0.35}>
          <Typography variant="body2">{row.teacherName || "Not assigned"}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.teacherEmployeeCode || "No employee code"}
          </Typography>
        </Stack>
      ),
    },
  ];

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={record.examName}
        subtitle={`${record.examTypeName} | ${record.className} (${record.section})`}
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
            <ExamStatusChip value={record.status} />
            <Chip label={`${record.subjectCount} subjects`} variant="outlined" />
            <Chip label={`${record.totalMaxMarks} total marks`} variant="outlined" />
          </Stack>

          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
            <Button variant="outlined" onClick={() => navigate(`${page.basePath}/schedules`)}>
              Back to list
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate(`${page.basePath}/schedules/${record.id}/edit`)}
            >
              Edit
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        <Tabs value={activeTab} onChange={(_event, value) => setActiveTab(value)}>
          <Tab label="Subject Schedule" />
          <Tab label="Summary" />
          <Tab label="Audit" />
        </Tabs>
      </Paper>

      {activeTab === 0 ? (
        <AppDataTable
          columns={subjectColumns}
          rows={record.subjectSchedules.map((subject) => ({
            ...subject,
            id: subject.id ?? `${subject.subjectCode || subject.subjectName}`,
            subject: subject.subjectName,
            marks: subject.maxMarks,
            teacher: subject.teacherName,
          }))}
          emptyState="No subject schedules are available for this exam."
        />
      ) : null}

      {activeTab === 1 ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={1.25}>
            <Typography variant="h6">Schedule Summary</Typography>
            <Typography variant="body2" color="text.secondary">
              Window: {formatDate(record.startDate)} to {formatDate(record.endDate)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Teachers mapped: {record.teacherDirectory?.map((teacher) => teacher.teacherName).join(", ") || "No teachers assigned"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {record.notes || "No schedule notes have been added."}
            </Typography>
          </Stack>
        </Paper>
      ) : null}

      {activeTab === 2 ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={1}>
            <Typography variant="h6">Audit Trail</Typography>
            <Typography variant="body2" color="text.secondary">
              Created: {formatDate(record.createdAt)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Updated: {formatDate(record.updatedAt)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Deactivated: {formatDate(record.deactivatedAt, "Active")}
            </Typography>
          </Stack>
        </Paper>
      ) : null}
    </Stack>
  );
};

export default ExamScheduleDetailPage;
