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
import PageHero from "../../components/common/PageHero";
import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import {
  deactivateClassTimetableRecord,
  fetchClassTimetables,
  setClassTimetableFilters,
  setClassTimetablePage,
  setClassTimetablePageSize,
  updateClassTimetableRecordStatus,
} from "../../features/timetable/timetableSlice";
import {
  defaultClassTimetableFilters,
} from "../../constants/timetable/timetableConstants";
import TimetableFiltersBar, {
  createStatusFilter,
} from "../../features/timetable/components/TimetableFiltersBar";
import useAuth from "../../hooks/useAuth";
import { canManageTimetable } from "../../features/timetable/timetableAccess";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const ClassTimetableListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultClassTimetableFilters.search);
  const [pendingRecord, setPendingRecord] = useState(null);
  const bucket = useAppSelector((state) => state.timetable.classTimetables);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const canManage = canManageTimetable(user);

  useEffect(() => {
    setSearchValue(filters.search);
    dispatch(fetchClassTimetables());
  }, [
    dispatch,
    filters.search,
    filters.status,
    filters.academicYear,
    filters.className,
    filters.section,
    filters.teacherName,
    pagination.page,
    pagination.limit,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setClassTimetableFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  const columns = useMemo(
    () => [
      {
        key: "class",
        label: "Class",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">
              {row.className} ({row.section})
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {row.academicYear}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "effectiveWindow",
        label: "Effective Window",
        render: (_value, row) => (
          <Typography variant="body2" color="text.secondary">
            {row.effectiveFrom?.slice?.(0, 10)} to {row.effectiveTo?.slice?.(0, 10) || "Open"}
          </Typography>
        ),
      },
      {
        key: "coverage",
        label: "Coverage",
        render: (_value, row) => (
          <Typography variant="body2" color="text.secondary">
            {row.instructionSlots} instruction slots | {row.teacherDirectory?.length ?? 0} teachers
          </Typography>
        ),
      },
      {
        key: "status",
        label: "Status",
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [
            {
              label: "View details",
              onClick: () => navigate(`${page.basePath}/class/${row.id}`),
            },
          ];

          if (canManage) {
            actions.push({
              label: "Edit record",
              onClick: () => navigate(`${page.basePath}/class/${row.id}/edit`),
            });
            actions.push(
              row.status === "inactive"
                ? {
                    label: "Reactivate",
                    onClick: () =>
                      dispatch(
                        updateClassTimetableRecordStatus({
                          timetableId: row.id,
                          payload: { status: "active" },
                        }),
                      ),
                  }
                : {
                    label: "Deactivate",
                    color: "error",
                    onClick: () => setPendingRecord(row),
                  },
            );
          }

          return <RowActionMenu actions={actions} />;
        },
      },
    ],
    [canManage, dispatch, navigate, page.basePath],
  );

  const handleReset = () => {
    setSearchValue(defaultClassTimetableFilters.search);
    dispatch(setClassTimetableFilters(defaultClassTimetableFilters));
  };

  const handleDeactivate = async () => {
    if (!pendingRecord) {
      return;
    }

    try {
      await dispatch(deactivateClassTimetableRecord(pendingRecord.id)).unwrap();
      setPendingRecord(null);
    } catch {
      // Slice exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Class Timetables"
        subtitle="Review published weekly schedules by academic year, class, section, and teacher coverage."
        chipLabel={`${pagination.total} records`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <TimetableFiltersBar
        title="Class timetable directory"
        description="Search and filter weekly timetables before moving into detail, edit, or teacher-facing review."
        searchLabel="Search timetables"
        searchValue={searchValue}
        searchPlaceholder="Search by class, section, subject, or teacher"
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManage ? () => navigate(`${page.basePath}/class/new`) : null}
        addLabel="Create Timetable"
        filters={[
          {
            key: "academicYear",
            label: "Academic Year",
            value: filters.academicYear,
            onChange: (value) => dispatch(setClassTimetableFilters({ academicYear: value })),
          },
          {
            key: "className",
            label: "Class",
            value: filters.className,
            onChange: (value) => dispatch(setClassTimetableFilters({ className: value })),
          },
          {
            key: "section",
            label: "Section",
            value: filters.section,
            onChange: (value) => dispatch(setClassTimetableFilters({ section: value })),
            sx: { maxWidth: { xs: "100%", md: 150 } },
          },
          {
            key: "teacherName",
            label: "Teacher Name",
            value: filters.teacherName,
            onChange: (value) => dispatch(setClassTimetableFilters({ teacherName: value })),
          },
          createStatusFilter(filters.status, (value) =>
            dispatch(setClassTimetableFilters({ status: value })),
          ),
        ]}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <AppDataTable
            columns={columns}
            rows={list.map((record) => ({ ...record, class: record.title }))}
            emptyState="No class timetables match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setClassTimetablePage(nextPage + 1))
            }
            onRowsPerPageChange={(event) =>
              dispatch(setClassTimetablePageSize(Number(event.target.value)))
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(pendingRecord)}
        title="Deactivate class timetable?"
        description="The timetable will remain available for audit history, but it will no longer be treated as active."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setPendingRecord(null)}
        onConfirm={handleDeactivate}
      >
        {pendingRecord ? (
          <Typography variant="body2">
            {pendingRecord.className} ({pendingRecord.section}) will be marked inactive.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default ClassTimetableListPage;
