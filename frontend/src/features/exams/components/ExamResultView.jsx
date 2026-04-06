import { useState } from "react";
import {
  Box,
  Chip,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import AppDataTable from "../../../components/tables/AppDataTable";
import { formatDate } from "../../../utils/formatting";
import { formatPercentage } from "../examsHelpers";
import ExamStatusChip from "./ExamStatusChip";

const ExamResultView = ({ data, emptyMessage }) => {
  const [activeTab, setActiveTab] = useState(0);

  if (!data?.result) {
    return (
      <Paper sx={{ p: 3, borderRadius: 4 }}>
        <Typography variant="body2" color="text.secondary">
          {emptyMessage}
        </Typography>
      </Paper>
    );
  }

  const { result, schedule } = data;
  const subjectColumns = [
    {
      key: "subject",
      label: "Subject",
      render: (_value, row) => (
        <Stack spacing={0.4}>
          <Typography variant="subtitle2">{row.subjectName}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.subjectCode || "No code"}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "marks",
      label: "Marks",
      render: (_value, row) => (
        <Stack spacing={0.35}>
          <Typography variant="body2">
            {row.obtainedMarks ?? 0} / {row.maxMarks}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Pass marks: {row.passMarks}
          </Typography>
        </Stack>
      ),
    },
    {
      key: "grade",
      label: "Grade",
      render: (value) => value || "Not assigned",
    },
    {
      key: "status",
      label: "Status",
      render: (_value, row) => (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <ExamStatusChip value={row.attendanceStatus} variant="outlined" />
          <ExamStatusChip value={row.resultStatus} />
        </Stack>
      ),
    },
  ];

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          justifyContent="space-between"
          spacing={2}
          alignItems={{ xs: "flex-start", lg: "center" }}
        >
          <Stack spacing={0.75}>
            <Typography variant="h6">{result.student.studentName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {result.examName} | {result.examTypeName}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={`Rank ${result.rank ?? "N/A"}`} variant="outlined" />
            <Chip label={formatPercentage(result.percentage)} />
            <ExamStatusChip value={result.status} />
            <ExamStatusChip value={result.overallResult} />
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        <Box sx={{ borderBottom: "1px solid rgba(14, 32, 88, 0.08)", px: 2 }}>
          <Tabs value={activeTab} onChange={(_event, value) => setActiveTab(value)}>
            <Tab label="Subject Marks" />
            <Tab label="Summary" />
            <Tab label="Audit" />
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2.25, md: 3 } }}>
          {activeTab === 0 ? (
            <AppDataTable
              columns={subjectColumns}
              rows={result.subjectResults.map((subject) => ({
                ...subject,
                id: subject.id ?? `${subject.subjectCode || subject.subjectName}`,
                subject: subject.subjectName,
                marks: subject.obtainedMarks,
                status: subject.resultStatus,
              }))}
              emptyState="No subject marks are available for this result."
            />
          ) : null}

          {activeTab === 1 ? (
            <Stack spacing={1.25}>
              <Typography variant="h6">Result Summary</Typography>
              <Typography variant="body2" color="text.secondary">
                Total obtained: {result.totalObtainedMarks} / {result.totalMaxMarks}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Percentage: {formatPercentage(result.percentage)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Passed subjects: {result.passCount} | Failed subjects: {result.failCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Absent subjects: {result.absentCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Schedule window: {formatDate(schedule?.startDate)} to {formatDate(schedule?.endDate)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {result.remarks || "No result remarks have been added."}
              </Typography>
            </Stack>
          ) : null}

          {activeTab === 2 ? (
            <Stack spacing={1}>
              <Typography variant="h6">Audit Trail</Typography>
              <Typography variant="body2" color="text.secondary">
                Created: {formatDate(result.createdAt)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Updated: {formatDate(result.updatedAt)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Published: {formatDate(result.publishedAt, "Not published")}
              </Typography>
            </Stack>
          ) : null}
        </Box>
      </Paper>
    </Stack>
  );
};

export default ExamResultView;
