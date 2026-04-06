import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  LinearProgress,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import PageHero from "../../components/common/PageHero";
import {
  defaultClassResultFilters,
  examResultStatusOptions,
} from "../../constants/exams/examsConstants";
import ExamStatusChip from "../../features/exams/components/ExamStatusChip";
import ExamsFiltersBar from "../../features/exams/components/ExamsFiltersBar";
import {
  fetchClassResults,
  setClassResultFilters,
  setClassResultPage,
  setClassResultPageSize,
} from "../../features/exams/examsSlice";
import { formatPercentage } from "../../features/exams/examsHelpers";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { examsService } from "../../services/exams/examsService";

const ClassResultsPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState(defaultClassResultFilters.search);
  const [scheduleOptions, setScheduleOptions] = useState([]);
  const bucket = useAppSelector((state) => state.exams.classResults);
  const { list, listStatus, filters, pagination, error, summary } = bucket;

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    let active = true;

    const loadSchedules = async () => {
      try {
        const result = await examsService.getSchedules({ limit: 50 });

        if (active) {
          setScheduleOptions(result.records);
        }
      } catch {
        if (active) {
          setScheduleOptions([]);
        }
      }
    };

    loadSchedules();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setClassResultFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchClassResults());
  }, [
    dispatch,
    filters.search,
    filters.scheduleId,
    filters.academicYear,
    filters.className,
    filters.section,
    filters.examName,
    filters.status,
    pagination.page,
    pagination.limit,
  ]);

  const columns = useMemo(
    () => [
      {
        key: "student",
        label: "Student",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="subtitle2">{row.student.studentName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.student.admissionNumber || "No admission number"} | Roll {row.student.rollNumber || "N/A"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "exam",
        label: "Exam",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.examName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.examTypeName}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "score",
        label: "Result Summary",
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
        label: "Status",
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
                onClick: () => navigate(`${page.basePath}/results/${row.id}`),
              },
            ]}
          />
        ),
      },
    ],
    [navigate, page.basePath],
  );

  const handleReset = () => {
    setSearchValue(defaultClassResultFilters.search);
    dispatch(setClassResultFilters(defaultClassResultFilters));
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Class Results"
        subtitle="Review published and draft results with rank-ready class summaries."
        chipLabel={`${pagination.total} results`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <ExamsFiltersBar
        title="Result filters"
        description="Refine class-wise results by exam schedule, academic scope, exam name, and publication state."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        filters={[
          {
            key: "scheduleId",
            label: "Exam Schedule",
            value: filters.scheduleId,
            options: [
              { value: "", label: "All schedules" },
              ...scheduleOptions.map((option) => ({
                value: option.id,
                label: `${option.examName} | ${option.className} (${option.section})`,
              })),
            ],
            onChange: (value) => dispatch(setClassResultFilters({ scheduleId: value })),
            sx: { minWidth: { xs: "100%", md: 300 } },
          },
          {
            key: "academicYear",
            label: "Academic Year",
            value: filters.academicYear,
            onChange: (value) => dispatch(setClassResultFilters({ academicYear: value })),
          },
          {
            key: "className",
            label: "Class",
            value: filters.className,
            onChange: (value) => dispatch(setClassResultFilters({ className: value })),
          },
          {
            key: "section",
            label: "Section",
            value: filters.section,
            onChange: (value) => dispatch(setClassResultFilters({ section: value })),
            sx: { maxWidth: { xs: "100%", md: 150 } },
          },
          {
            key: "status",
            label: "Result Status",
            value: filters.status,
            options: [{ value: "", label: "All statuses" }, ...examResultStatusOptions],
            onChange: (value) => dispatch(setClassResultFilters({ status: value })),
            sx: { maxWidth: { xs: "100%", md: 180 } },
          },
        ]}
      />

      {summary ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} flexWrap="wrap" useFlexGap>
            <Typography variant="body2" color="text.secondary">
              Total results: {summary.totalResults}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Pass: {summary.passCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Fail: {summary.failCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Published: {summary.publishedResults}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Topper: {summary.topper?.studentName || "Not available"}
            </Typography>
          </Stack>
        </Paper>
      ) : null}

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <AppDataTable
            columns={columns}
            rows={list.map((record) => ({
              ...record,
              student: record.student.studentName,
              exam: record.examName,
              score: record.totalObtainedMarks,
            }))}
            emptyState="No results match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setClassResultPage(nextPage + 1))
            }
            onRowsPerPageChange={(event) =>
              dispatch(setClassResultPageSize(Number(event.target.value)))
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>
    </Stack>
  );
};

export default ClassResultsPage;
