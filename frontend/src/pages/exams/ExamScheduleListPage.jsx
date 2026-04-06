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

import AppDialog from "../../components/dialogs/AppDialog";
import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import PageHero from "../../components/common/PageHero";
import {
  defaultExamScheduleFilters,
  examScheduleStatusOptions,
} from "../../constants/exams/examsConstants";
import {
  canManageExamSchedules,
} from "../../features/exams/examsAccess";
import ExamsFiltersBar from "../../features/exams/components/ExamsFiltersBar";
import ExamStatusChip from "../../features/exams/components/ExamStatusChip";
import {
  deactivateExamScheduleRecord,
  fetchExamSchedules,
  setExamScheduleFilters,
  setExamSchedulePage,
  setExamSchedulePageSize,
  updateExamScheduleRecordStatus,
} from "../../features/exams/examsSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDate } from "../../utils/formatting";

const ExamScheduleListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultExamScheduleFilters.search);
  const [pendingRecord, setPendingRecord] = useState(null);
  const bucket = useAppSelector((state) => state.exams.schedules);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const canManage = canManageExamSchedules(user);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setExamScheduleFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchExamSchedules());
  }, [
    dispatch,
    filters.search,
    filters.status,
    filters.academicYear,
    filters.className,
    filters.section,
    filters.examTypeName,
    pagination.page,
    pagination.limit,
  ]);

  const columns = useMemo(
    () => [
      {
        key: "examName",
        label: "Schedule",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.examName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.examTypeName}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "scope",
        label: "Academic Scope",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.academicYear}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.className} ({row.section})
            </Typography>
          </Stack>
        ),
      },
      {
        key: "window",
        label: "Schedule Window",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">
              {formatDate(row.startDate)} to {formatDate(row.endDate)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {row.subjectCount} subjects | {row.totalMaxMarks} total marks
            </Typography>
          </Stack>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <ExamStatusChip value={value} />,
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [
            {
              label: "View schedule",
              onClick: () => navigate(`${page.basePath}/schedules/${row.id}`),
            },
          ];

          if (canManage) {
            actions.push({
              label: "Edit schedule",
              onClick: () => navigate(`${page.basePath}/schedules/${row.id}/edit`),
            });
            actions.push({
              label: row.status === "inactive" ? "Reactivate" : "Deactivate",
              color: row.status === "inactive" ? undefined : "error",
              onClick:
                row.status === "inactive"
                  ? () =>
                      dispatch(
                        updateExamScheduleRecordStatus({
                          scheduleId: row.id,
                          payload: { status: "draft" },
                        }),
                      )
                  : () => setPendingRecord(row),
            });
          }

          return <RowActionMenu actions={actions} />;
        },
      },
    ],
    [canManage, dispatch, navigate, page.basePath],
  );

  const handleReset = () => {
    setSearchValue(defaultExamScheduleFilters.search);
    dispatch(setExamScheduleFilters(defaultExamScheduleFilters));
  };

  const handleDeactivate = async () => {
    if (!pendingRecord) {
      return;
    }

    try {
      await dispatch(deactivateExamScheduleRecord(pendingRecord.id)).unwrap();
      setPendingRecord(null);
    } catch {
      // Slice exposes API error state.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Exam Schedules"
        subtitle="Maintain class-wise exam plans, subject slots, and publication lifecycle in one register."
        chipLabel={`${pagination.total} records`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <ExamsFiltersBar
        title="Schedule directory"
        description="Search schedules by exam type, academic year, class, section, and lifecycle status."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManage ? () => navigate(`${page.basePath}/schedules/new`) : null}
        addLabel="New Schedule"
        filters={[
          {
            key: "academicYear",
            label: "Academic Year",
            value: filters.academicYear,
            onChange: (value) => dispatch(setExamScheduleFilters({ academicYear: value })),
          },
          {
            key: "className",
            label: "Class",
            value: filters.className,
            onChange: (value) => dispatch(setExamScheduleFilters({ className: value })),
          },
          {
            key: "section",
            label: "Section",
            value: filters.section,
            onChange: (value) => dispatch(setExamScheduleFilters({ section: value })),
            sx: { maxWidth: { xs: "100%", md: 150 } },
          },
          {
            key: "examTypeName",
            label: "Exam Type",
            value: filters.examTypeName,
            onChange: (value) => dispatch(setExamScheduleFilters({ examTypeName: value })),
          },
          {
            key: "status",
            label: "Status",
            value: filters.status,
            options: [{ value: "", label: "All statuses" }, ...examScheduleStatusOptions],
            onChange: (value) => dispatch(setExamScheduleFilters({ status: value })),
            sx: { maxWidth: { xs: "100%", md: 180 } },
          },
        ]}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <AppDataTable
            columns={columns}
            rows={list}
            emptyState="No exam schedules match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setExamSchedulePage(nextPage + 1))
            }
            onRowsPerPageChange={(event) =>
              dispatch(setExamSchedulePageSize(Number(event.target.value)))
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(pendingRecord)}
        title="Deactivate exam schedule?"
        description="The schedule will remain in history, but it will no longer be available for active planning and marks workflows."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setPendingRecord(null)}
        onConfirm={handleDeactivate}
      >
        {pendingRecord ? (
          <Typography variant="body2">
            {pendingRecord.examName} for {pendingRecord.className} ({pendingRecord.section}) will be marked inactive.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default ExamScheduleListPage;
