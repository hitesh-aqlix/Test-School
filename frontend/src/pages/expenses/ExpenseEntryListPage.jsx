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
  defaultExpenseEntryFilters,
  expensePaymentStatusOptions,
  expenseStatusOptions,
  formatCurrency,
} from "../../features/expenses/expensesHelpers";
import {
  deactivateExpenseEntryRecord,
  fetchExpenseEntries,
  setExpenseCollectionFilters,
  setExpenseCollectionPage,
  setExpenseCollectionPageSize,
  updateExpenseEntryRecordStatus,
} from "../../features/expenses/expensesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import useAuth from "../../hooks/useAuth";
import { expensesService } from "../../services/expenses/expensesService";
import { formatDate } from "../../utils/formatting";

const ExpenseEntryListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = canManageExpenses(user);
  const [searchValue, setSearchValue] = useState(defaultExpenseEntryFilters.search);
  const [pendingRecord, setPendingRecord] = useState(null);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [partyOptions, setPartyOptions] = useState([]);
  const bucket = useAppSelector((state) => state.expenses.entries);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [categoriesResponse, partiesResponse] = await Promise.all([
          expensesService.getCategories({
            page: 1,
            limit: 100,
            status: "active",
          }),
          expensesService.getParties({
            page: 1,
            limit: 100,
            status: "active",
          }),
        ]);

        setCategoryOptions(categoriesResponse.records ?? []);
        setPartyOptions(partiesResponse.records ?? []);
      } catch {
        setCategoryOptions([]);
        setPartyOptions([]);
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(
          setExpenseCollectionFilters({
            bucket: "entries",
            filters: { search: searchValue },
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchExpenseEntries());
  }, [
    dispatch,
    filters.categoryId,
    filters.endDate,
    filters.partyId,
    filters.paymentStatus,
    filters.search,
    filters.startDate,
    filters.status,
    pagination.limit,
    pagination.page,
  ]);

  const columns = useMemo(
    () => [
      {
        key: "expense",
        label: "Expense",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.expenseTitle}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.voucherNumber} | {formatDate(row.expenseDate)}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "mapping",
        label: "Category & Party",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.categorySnapshot?.categoryName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.partySnapshot?.partyName}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "amount",
        label: "Finance",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{formatCurrency(row.totalAmount)}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.paymentModeName || "Payment mode not set"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (_value, row) => (
          <Stack spacing={0.75}>
            <ExpenseStatusChip value={row.status} />
            <ExpenseStatusChip value={row.paymentStatus} variant="outlined" />
          </Stack>
        ),
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [
            {
              label: "View details",
              onClick: () => navigate(`${page.basePath}/entries/${row.id}`),
            },
          ];

          if (canManage) {
            actions.push({
              label: "Edit voucher",
              onClick: () => navigate(`${page.basePath}/entries/${row.id}/edit`),
            });

            if (row.status === "draft") {
              actions.push({
                label: "Post voucher",
                onClick: () =>
                  dispatch(
                    updateExpenseEntryRecordStatus({
                      expenseId: row.id,
                      payload: { status: "posted" },
                    }),
                  ),
              });
            }

            if (row.status === "posted") {
              actions.push({
                label: "Mark draft",
                onClick: () =>
                  dispatch(
                    updateExpenseEntryRecordStatus({
                      expenseId: row.id,
                      payload: { status: "draft" },
                    }),
                  ),
              });
            }

            if (row.status !== "cancelled") {
              actions.push({
                label: "Cancel voucher",
                color: "error",
                onClick: () => setPendingRecord(row),
              });
            }
          }

          return <RowActionMenu actions={actions} />;
        },
      },
    ],
    [canManage, dispatch, navigate, page.basePath],
  );

  const handleReset = () => {
    setSearchValue(defaultExpenseEntryFilters.search);
    dispatch(
      setExpenseCollectionFilters({
        bucket: "entries",
        filters: defaultExpenseEntryFilters,
      }),
    );
  };

  const handleCancelVoucher = async () => {
    if (!pendingRecord) {
      return;
    }

    try {
      await dispatch(deactivateExpenseEntryRecord(pendingRecord.id)).unwrap();
      setPendingRecord(null);
    } catch {
      // Slice exposes the current API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Expense Vouchers"
        subtitle="Create, post, and review expense entries with clean category, party, and payment metadata."
        chipLabel={`${pagination.total} vouchers`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <ExpensesFiltersBar
        title="Expense register"
        description="Filter by lifecycle, category, party, and date range before opening voucher details or posting actions."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManage ? () => navigate(`${page.basePath}/entries/new`) : null}
        addLabel="New Expense"
        filters={[
          {
            key: "status",
            label: "Voucher Status",
            value: filters.status,
            options: expenseStatusOptions,
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "entries",
                  filters: { status: value },
                }),
              ),
          },
          {
            key: "paymentStatus",
            label: "Payment Status",
            value: filters.paymentStatus,
            options: expensePaymentStatusOptions,
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "entries",
                  filters: { paymentStatus: value },
                }),
              ),
          },
          {
            key: "categoryId",
            label: "Category",
            value: filters.categoryId,
            options: [
              { value: "", label: "All categories" },
              ...categoryOptions.map((record) => ({
                value: record.id,
                label: record.categoryName,
              })),
            ],
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "entries",
                  filters: { categoryId: value },
                }),
              ),
          },
          {
            key: "partyId",
            label: "Party",
            value: filters.partyId,
            options: [
              { value: "", label: "All parties" },
              ...partyOptions.map((record) => ({
                value: record.id,
                label: record.partyName,
              })),
            ],
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "entries",
                  filters: { partyId: value },
                }),
              ),
          },
          {
            key: "startDate",
            label: "From",
            value: filters.startDate,
            type: "date",
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "entries",
                  filters: { startDate: value },
                }),
              ),
          },
          {
            key: "endDate",
            label: "To",
            value: filters.endDate,
            type: "date",
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "entries",
                  filters: { endDate: value },
                }),
              ),
          },
        ]}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <AppDataTable
            columns={columns}
            rows={list}
            emptyState="No expense entries match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(
                setExpenseCollectionPage({
                  bucket: "entries",
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setExpenseCollectionPageSize({
                  bucket: "entries",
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
        title="Cancel expense voucher?"
        description="Cancelling the voucher keeps it in history and voids the related cashbook movement."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Cancel Voucher"}
        confirmColor="error"
        onClose={() => setPendingRecord(null)}
        onConfirm={handleCancelVoucher}
      >
        {pendingRecord ? (
          <Typography variant="body2">
            {pendingRecord.expenseTitle} will be marked cancelled.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default ExpenseEntryListPage;
