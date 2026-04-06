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
  canManageExpenses,
} from "../../features/expenses/expensesAccess";
import ExpensesFiltersBar from "../../features/expenses/components/ExpensesFiltersBar";
import ExpenseStatusChip from "../../features/expenses/components/ExpenseStatusChip";
import {
  buildPartySummary,
  defaultExpensePartyFilters,
  expenseCategoryStatusOptions,
  partyTypeOptions,
} from "../../features/expenses/expensesHelpers";
import {
  deactivateExpensePartyRecord,
  fetchExpenseParties,
  setExpenseCollectionFilters,
  setExpenseCollectionPage,
  setExpenseCollectionPageSize,
  updateExpensePartyRecordStatus,
} from "../../features/expenses/expensesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import useAuth from "../../hooks/useAuth";
import { formatDateTime } from "../../utils/formatting";

const ExpensePartyListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = canManageExpenses(user);
  const [searchValue, setSearchValue] = useState(defaultExpensePartyFilters.search);
  const [pendingRecord, setPendingRecord] = useState(null);
  const bucket = useAppSelector((state) => state.expenses.parties);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(
          setExpenseCollectionFilters({
            bucket: "parties",
            filters: { search: searchValue },
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchExpenseParties());
  }, [
    dispatch,
    filters.partyType,
    filters.search,
    filters.status,
    pagination.limit,
    pagination.page,
  ]);

  const columns = useMemo(
    () => [
      {
        key: "party",
        label: "Party",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.partyName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.partyCode || "No code"} | {row.partyType || "Other"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "contact",
        label: "Contact",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.contactPerson || "No contact person"}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.phoneNumber || row.email || "No phone or email"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "summary",
        label: "Finance Metadata",
        render: (_value, row) => (
          <Typography variant="body2" color="text.secondary">
            {buildPartySummary(row)}
          </Typography>
        ),
      },
      {
        key: "updatedAt",
        label: "Last Updated",
        render: (value) => formatDateTime(value),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <ExpenseStatusChip value={value} />,
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [];

          if (canManage) {
            actions.push({
              label: "Edit party",
              onClick: () => navigate(`${page.basePath}/parties/${row.id}/edit`),
            });

            actions.push(
              row.status === "inactive"
                ? {
                    label: "Reactivate",
                    onClick: () =>
                      dispatch(
                        updateExpensePartyRecordStatus({
                          partyId: row.id,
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
    setSearchValue(defaultExpensePartyFilters.search);
    dispatch(
      setExpenseCollectionFilters({
        bucket: "parties",
        filters: defaultExpensePartyFilters,
      }),
    );
  };

  const handleDeactivate = async () => {
    if (!pendingRecord) {
      return;
    }

    try {
      await dispatch(deactivateExpensePartyRecord(pendingRecord.id)).unwrap();
      setPendingRecord(null);
    } catch {
      // Slice exposes the current API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Party Master"
        subtitle="Maintain vendors, service providers, contractors, and finance counterparties used in expense workflows."
        chipLabel={`${pagination.total} records`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <ExpensesFiltersBar
        title="Expense party directory"
        description="Search finance counterparties, filter by lifecycle, and keep contact metadata ready for voucher entry."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManage ? () => navigate(`${page.basePath}/parties/new`) : null}
        addLabel="New Party"
        filters={[
          {
            key: "partyType",
            label: "Party Type",
            value: filters.partyType,
            options: partyTypeOptions,
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "parties",
                  filters: { partyType: value },
                }),
              ),
          },
          {
            key: "status",
            label: "Status",
            value: filters.status,
            options: expenseCategoryStatusOptions,
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "parties",
                  filters: { status: value },
                }),
              ),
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
            emptyState="No expense parties match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(
                setExpenseCollectionPage({
                  bucket: "parties",
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setExpenseCollectionPageSize({
                  bucket: "parties",
                  limit: Number(event.target.value),
                }),
              )
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(pendingRecord)}
        title="Deactivate expense party?"
        description="The party will stay in finance history but will be marked inactive for future voucher selection."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setPendingRecord(null)}
        onConfirm={handleDeactivate}
      >
        {pendingRecord ? (
          <Typography variant="body2">
            {pendingRecord.partyName} will be marked inactive.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default ExpensePartyListPage;
