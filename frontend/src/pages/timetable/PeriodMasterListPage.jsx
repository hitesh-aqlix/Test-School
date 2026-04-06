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
import TimetableFiltersBar, {
  createStatusFilter,
} from "../../features/timetable/components/TimetableFiltersBar";
import {
  deactivatePeriodMasterRecord,
  fetchPeriodMasters,
  setPeriodFilters,
  setPeriodPage,
  setPeriodPageSize,
  updatePeriodMasterRecordStatus,
} from "../../features/timetable/timetableSlice";
import { defaultPeriodFilters } from "../../constants/timetable/timetableConstants";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import useAuth from "../../hooks/useAuth";
import { canManageTimetable } from "../../features/timetable/timetableAccess";

const PeriodMasterListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultPeriodFilters.search);
  const [pendingRecord, setPendingRecord] = useState(null);
  const bucket = useAppSelector((state) => state.timetable.periodMasters);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const canManage = canManageTimetable(user);

  useEffect(() => {
    setSearchValue(filters.search);
    dispatch(fetchPeriodMasters());
  }, [dispatch, filters.search, filters.status, filters.academicYear, pagination.page, pagination.limit]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setPeriodFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  const columns = useMemo(
    () => [
      {
        key: "period",
        label: "Period",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.periodName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.periodCode || "No code"} | {row.startTime} - {row.endTime}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "academicYear",
        label: "Academic Year",
      },
      {
        key: "orderIndex",
        label: "Order",
      },
      {
        key: "status",
        label: "Status",
        render: (value) => value,
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [
            {
              label: "View details",
              onClick: () => navigate(`${page.basePath}/periods/${row.id}`),
            },
          ];

          if (canManage) {
            actions.push({
              label: "Edit record",
              onClick: () => navigate(`${page.basePath}/periods/${row.id}/edit`),
            });
            actions.push(
              row.status === "inactive"
                ? {
                    label: "Reactivate",
                    onClick: () =>
                      dispatch(
                        updatePeriodMasterRecordStatus({
                          periodId: row.id,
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

  const rows = list.map((record) => ({
    ...record,
    period: record.periodName,
  }));

  const handleReset = () => {
    setSearchValue(defaultPeriodFilters.search);
    dispatch(setPeriodFilters(defaultPeriodFilters));
  };

  const handleDeactivate = async () => {
    if (!pendingRecord) {
      return;
    }

    try {
      await dispatch(deactivatePeriodMasterRecord(pendingRecord.id)).unwrap();
      setPendingRecord(null);
    } catch {
      // Slice exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Period Master"
        subtitle="Maintain ordered periods, break slots, and reusable schedule timing blocks."
        chipLabel={`${pagination.total} records`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <TimetableFiltersBar
        title="Period master directory"
        description="Search and maintain the reusable periods that power class timetable planning."
        searchLabel="Search periods"
        searchValue={searchValue}
        searchPlaceholder="Search by name, code, or academic year"
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManage ? () => navigate(`${page.basePath}/periods/new`) : null}
        addLabel="Add Period"
        filters={[
          {
            key: "academicYear",
            label: "Academic Year",
            value: filters.academicYear,
            onChange: (value) => dispatch(setPeriodFilters({ academicYear: value })),
          },
          createStatusFilter(filters.status, (value) =>
            dispatch(setPeriodFilters({ status: value })),
          ),
        ]}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <AppDataTable
            columns={columns}
            rows={rows}
            emptyState="No period master records match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) => dispatch(setPeriodPage(nextPage + 1))}
            onRowsPerPageChange={(event) =>
              dispatch(setPeriodPageSize(Number(event.target.value)))
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(pendingRecord)}
        title="Deactivate period?"
        description="The period master will remain available for history, but it will be marked inactive."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setPendingRecord(null)}
        onConfirm={handleDeactivate}
      >
        {pendingRecord ? (
          <Typography variant="body2">
            {pendingRecord.periodName} will no longer be offered as an active period option.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default PeriodMasterListPage;
