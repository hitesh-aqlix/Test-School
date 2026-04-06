import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  LinearProgress,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import PageHero from "../../components/common/PageHero";
import AppDataTable from "../../components/tables/AppDataTable";
import ExpensesFiltersBar from "../../features/expenses/components/ExpensesFiltersBar";
import ExpenseStatusChip from "../../features/expenses/components/ExpenseStatusChip";
import {
  cashbookStatusOptions,
  defaultCashbookFilters,
  formatCurrency,
} from "../../features/expenses/expensesHelpers";
import {
  fetchCashbookEntries,
  setExpenseCollectionFilters,
  setExpenseCollectionPage,
  setExpenseCollectionPageSize,
} from "../../features/expenses/expensesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { expensesService } from "../../services/expenses/expensesService";
import { formatDate } from "../../utils/formatting";

const CashbookListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const [searchValue, setSearchValue] = useState(defaultCashbookFilters.search);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [partyOptions, setPartyOptions] = useState([]);
  const bucket = useAppSelector((state) => state.expenses.cashbook);
  const { list, listStatus, filters, pagination, error } = bucket;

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
            bucket: "cashbook",
            filters: { search: searchValue },
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchCashbookEntries());
  }, [
    dispatch,
    filters.categoryId,
    filters.endDate,
    filters.partyId,
    filters.search,
    filters.startDate,
    filters.status,
    pagination.limit,
    pagination.page,
  ]);

  const columns = useMemo(
    () => [
      {
        key: "voucher",
        label: "Voucher",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.voucherNumber}</Typography>
            <Typography variant="body2" color="text.secondary">
              {formatDate(row.transactionDate)} | {row.voucherType || "payment"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "mapping",
        label: "Category & Party",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">
              {row.categorySnapshot?.categoryName || "No category"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {row.partySnapshot?.partyName || "No party"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "payment",
        label: "Payment",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{formatCurrency(row.amount)}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.paymentModeName || "Payment mode not set"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <ExpenseStatusChip value={value} />,
      },
    ],
    [],
  );

  const handleReset = () => {
    setSearchValue(defaultCashbookFilters.search);
    dispatch(
      setExpenseCollectionFilters({
        bucket: "cashbook",
        filters: defaultCashbookFilters,
      }),
    );
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Cashbook Transactions"
        subtitle="Review posted finance movements, voucher mapping, and payment references from one transaction list."
        chipLabel={`${pagination.total} transactions`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <ExpensesFiltersBar
        title="Cashbook register"
        description="Search cashbook movements by voucher, category, party, status, and date range."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        filters={[
          {
            key: "status",
            label: "Status",
            value: filters.status,
            options: cashbookStatusOptions,
            onChange: (value) =>
              dispatch(
                setExpenseCollectionFilters({
                  bucket: "cashbook",
                  filters: { status: value },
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
                  bucket: "cashbook",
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
                  bucket: "cashbook",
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
                  bucket: "cashbook",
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
                  bucket: "cashbook",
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
            emptyState="No cashbook transactions match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(
                setExpenseCollectionPage({
                  bucket: "cashbook",
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setExpenseCollectionPageSize({
                  bucket: "cashbook",
                  limit: Number(event.target.value),
                }),
              )
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>
    </Stack>
  );
};

export default CashbookListPage;
