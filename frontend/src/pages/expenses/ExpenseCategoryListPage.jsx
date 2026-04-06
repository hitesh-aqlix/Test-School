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
  defaultExpenseCategoryFilters,
  expenseCategoryStatusOptions,
} from "../../features/expenses/expensesHelpers";
import {
  deactivateExpenseCategoryRecord,
  fetchExpenseCategories,
  setExpenseCollectionFilters,
  setExpenseCollectionPage,
  setExpenseCollectionPageSize,
  updateExpenseCategoryRecordStatus,
} from "../../features/expenses/expensesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import useAuth from "../../hooks/useAuth";
import { formatDateTime } from "../../utils/formatting";

const ExpenseCategoryListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = canManageExpenses(user);
  const [searchValue, setSearchValue] = useState(defaultExpenseCategoryFilters.search);
  const [pendingRecord, setPendingRecord] = useState(null);
  const bucket = useAppSelector((state) => state.expenses.categories);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(
          setExpenseCollectionFilters({
            bucket: "categories",
            filters: { search: searchValue },
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchExpenseCategories());
  }, [dispatch, filters.search, filters.status, pagination.limit, pagination.page]);

  const columns = useMemo(
    () => [
      {
        key: "category",
        label: "Category",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.categoryName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.categoryCode || "No code assigned"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "description",
        label: "Description",
        render: (value) => (
          <Typography variant="body2" color="text.secondary">
            {value || "No description added."}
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
              label: "Edit category",
              onClick: () => navigate(`${page.basePath}/categories/${row.id}/edit`),
            });

            actions.push(
              row.status === "inactive"
                ? {
                    label: "Reactivate",
                    onClick: () =>
                      dispatch(
                        updateExpenseCategoryRecordStatus({
                          categoryId: row.id,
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
    setSearchValue(defaultExpenseCategoryFilters.search);
    dispatch(
      setExpenseCollectionFilters({
        bucket: "categories",
        filters: defaultExpenseCategoryFilters,
      }),
    );
  };

  const handleDeactivate = async () => {
    if (!pendingRecord) {
      return;
    }

    try {
      await dispatch(deactivateExpenseCategoryRecord(pendingRecord.id)).unwrap();
      setPendingRecord(null);
    } catch {
      // Slice exposes the current API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Expense Categories"
        subtitle="Manage finance heads used by vouchers, reporting views, and cashbook grouping."
        chipLabel={`${pagination.total} records`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <ExpensesFiltersBar
        title="Expense category directory"
        description="Search category names, review lifecycle status, and maintain a clean spending taxonomy."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManage ? () => navigate(`${page.basePath}/categories/new`) : null}
        addLabel="New Category"
        filters={[
          {
            key: "status",
            label: "Status",
            value: filters.status,
            options: expenseCategoryStatusOptions,
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "categories",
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
            emptyState="No expense categories match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(
                setExpenseCollectionPage({
                  bucket: "categories",
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setExpenseCollectionPageSize({
                  bucket: "categories",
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
        title="Deactivate expense category?"
        description="The category will remain visible in finance history but will no longer stay active for new voucher flows."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setPendingRecord(null)}
        onConfirm={handleDeactivate}
      >
        {pendingRecord ? (
          <Typography variant="body2">
            {pendingRecord.categoryName} will be marked inactive.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default ExpenseCategoryListPage;
