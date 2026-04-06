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
  canManageFeeStructures,
} from "../../features/fees/feesAccess";
import FeesFiltersBar from "../../features/fees/components/FeesFiltersBar";
import FeeStatusChip from "../../features/fees/components/FeeStatusChip";
import {
  defaultFeeStructureFilters,
  feeStatusOptions,
  formatCurrency,
} from "../../features/fees/feesHelpers";
import {
  deactivateFeeStructureRecord,
  fetchFeeStructures,
  setFeeStructureFilters,
  setFeeStructurePage,
  setFeeStructurePageSize,
  updateFeeStructureRecordStatus,
} from "../../features/fees/feesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import useAuth from "../../hooks/useAuth";
import { formatDate } from "../../utils/formatting";

const FeeStructureListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultFeeStructureFilters.search);
  const [pendingRecord, setPendingRecord] = useState(null);
  const bucket = useAppSelector((state) => state.fees.structures);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const canManage = canManageFeeStructures(user);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setFeeStructureFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchFeeStructures());
  }, [
    dispatch,
    filters.search,
    filters.status,
    filters.academicYear,
    filters.className,
    filters.section,
    pagination.page,
    pagination.limit,
  ]);

  const columns = useMemo(
    () => [
      {
        key: "title",
        label: "Structure",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.code || "No code"}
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
              {row.className}
              {row.section ? ` (${row.section})` : ""}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "totals",
        label: "Amount",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{formatCurrency(row.netAmount)}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.feeItems?.length ?? 0} fee heads | Due {formatDate(row.dueDate)}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <FeeStatusChip value={value} />,
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [];

          if (canManage) {
            actions.push({
              label: "Edit structure",
              onClick: () => navigate(`${page.basePath}/structures/${row.id}/edit`),
            });

            actions.push(
              row.status === "inactive"
                ? {
                    label: "Reactivate",
                    onClick: () =>
                      dispatch(
                        updateFeeStructureRecordStatus({
                          structureId: row.id,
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
    setSearchValue(defaultFeeStructureFilters.search);
    dispatch(setFeeStructureFilters(defaultFeeStructureFilters));
  };

  const handleDeactivate = async () => {
    if (!pendingRecord) {
      return;
    }

    try {
      await dispatch(deactivateFeeStructureRecord(pendingRecord.id)).unwrap();
      setPendingRecord(null);
    } catch {
      // The slice exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Fee Structures"
        subtitle="Maintain reusable billing templates with concessions, recurring heads, and class-wise due dates."
        chipLabel={`${pagination.total} records`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <FeesFiltersBar
        title="Structure directory"
        description="Search finance templates by academic year, class scope, and current status before moving into assignment workflows."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManage ? () => navigate(`${page.basePath}/structures/new`) : null}
        addLabel="New Structure"
        filters={[
          {
            key: "academicYear",
            label: "Academic Year",
            value: filters.academicYear,
            onChange: (value) => dispatch(setFeeStructureFilters({ academicYear: value })),
          },
          {
            key: "className",
            label: "Class",
            value: filters.className,
            onChange: (value) => dispatch(setFeeStructureFilters({ className: value })),
          },
          {
            key: "section",
            label: "Section",
            value: filters.section,
            onChange: (value) => dispatch(setFeeStructureFilters({ section: value })),
            sx: { maxWidth: { xs: "100%", md: 160 } },
          },
          {
            key: "status",
            label: "Status",
            value: filters.status,
            options: feeStatusOptions,
            onChange: (value) => dispatch(setFeeStructureFilters({ status: value })),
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
            emptyState="No fee structures match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setFeeStructurePage(nextPage + 1))
            }
            onRowsPerPageChange={(event) =>
              dispatch(setFeeStructurePageSize(Number(event.target.value)))
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(pendingRecord)}
        title="Deactivate fee structure?"
        description="The template will remain in finance history but can no longer be used as an active billing structure."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setPendingRecord(null)}
        onConfirm={handleDeactivate}
      >
        {pendingRecord ? (
          <Typography variant="body2">
            {pendingRecord.title} will be marked inactive.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default FeeStructureListPage;
