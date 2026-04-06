import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import {
  fetchMyResults,
} from "../../features/exams/examsSlice";
import ExamStatusChip from "../../features/exams/components/ExamStatusChip";
import { formatPercentage } from "../../features/exams/examsHelpers";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const StudentSelfResultsPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { data, status, error } = useAppSelector((state) => state.exams.studentResults);

  useEffect(() => {
    dispatch(fetchMyResults());
  }, [dispatch]);

  const columns = useMemo(
    () => [
      {
        key: "exam",
        label: "Exam",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="subtitle2">{row.examName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.examTypeName}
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
              {row.totalObtainedMarks} / {row.totalMaxMarks}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formatPercentage(row.percentage)}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "rank",
        label: "Rank",
        render: (value) => value ?? "N/A",
      },
      {
        key: "status",
        label: "Outcome",
        render: (_value, row) => (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <ExamStatusChip value={row.status} />
            <ExamStatusChip value={row.overallResult} variant="outlined" />
          </Stack>
        ),
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => (
          <RowActionMenu
            actions={[
              {
                label: "View result",
                onClick: () => navigate(`${page.basePath}/${row.id}`),
              },
            ]}
          />
        ),
      },
    ],
    [navigate, page.basePath],
  );

  if (status === "loading" && !data) {
    return <FullScreenLoader message="Loading your results..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={data?.student?.admissionNumber ?? "Student results"}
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
            <Stack spacing={0.5}>
              <Typography variant="h6">{data.student.studentName}</Typography>
              <Typography variant="body2" color="text.secondary">
                {data.student.className} ({data.student.section}) | Roll {data.student.rollNumber || "N/A"}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label={`${data.summary?.publishedResults ?? 0} published`} variant="outlined" />
              <Chip label={`${data.summary?.passCount ?? 0} passed`} />
              <Chip label={`${data.summary?.failCount ?? 0} failed`} variant="outlined" />
            </Stack>
          </Stack>
        </Paper>
      ) : null}

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        <AppDataTable
          columns={columns}
          rows={(data?.results ?? []).map((record) => ({
            ...record,
            exam: record.examName,
            marks: record.totalObtainedMarks,
          }))}
          emptyState="No published results are available for your account yet."
        />
      </Paper>
    </Stack>
  );
};

export default StudentSelfResultsPage;
