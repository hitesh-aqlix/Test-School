import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import FormTextField from "../../components/forms/FormTextField";
import {
  expenseStatusOptions,
  formatCurrency,
} from "../../features/expenses/expensesHelpers";
import {
  clearExpenseSelection,
  createExpenseEntryRecord,
  fetchExpenseEntryById,
  updateExpenseEntryRecord,
} from "../../features/expenses/expensesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { expensesService } from "../../services/expenses/expensesService";
import { masterSetupService } from "../../services/masterSetup/masterSetupService";

const buildInitialState = () => ({
  expenseTitle: "",
  categoryId: "",
  partyId: "",
  voucherDate: "",
  expenseDate: "",
  amount: "",
  taxAmount: "",
  deductionAmount: "",
  paymentModeName: "",
  paymentModeCode: "",
  paymentReferenceNumber: "",
  description: "",
  status: "draft",
});

const ExpenseEntryFormPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { expenseId } = useParams();
  const isEditing = Boolean(expenseId);
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.expenses.entries,
  );
  const [formState, setFormState] = useState(buildInitialState);
  const [formError, setFormError] = useState("");
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [partyOptions, setPartyOptions] = useState([]);
  const [paymentModeOptions, setPaymentModeOptions] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [categoriesResponse, partiesResponse, paymentModesResponse] = await Promise.all([
          expensesService.getCategories({
            page: 1,
            limit: 100,
          }),
          expensesService.getParties({
            page: 1,
            limit: 100,
          }),
          masterSetupService.getRecords("payment-modes", {
            page: 1,
            limit: 100,
          }),
        ]);

        setCategoryOptions(categoriesResponse.records ?? []);
        setPartyOptions(partiesResponse.records ?? []);
        setPaymentModeOptions(paymentModesResponse.records ?? []);
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    if (isEditing) {
      dispatch(fetchExpenseEntryById(expenseId));
    }

    return () => {
      dispatch(clearExpenseSelection("entries"));
    };
  }, [dispatch, expenseId, isEditing]);

  useEffect(() => {
    if (!isEditing || !selectedRecord) {
      return;
    }

    setFormState({
      expenseTitle: selectedRecord.expenseTitle ?? "",
      categoryId: selectedRecord.categoryId ?? "",
      partyId: selectedRecord.partyId ?? "",
      voucherDate: selectedRecord.voucherDate?.slice?.(0, 10) ?? "",
      expenseDate: selectedRecord.expenseDate?.slice?.(0, 10) ?? "",
      amount: selectedRecord.amount ?? "",
      taxAmount: selectedRecord.taxAmount ?? "",
      deductionAmount: selectedRecord.deductionAmount ?? "",
      paymentModeName: selectedRecord.paymentModeName ?? "",
      paymentModeCode: selectedRecord.paymentModeCode ?? "",
      paymentReferenceNumber: selectedRecord.paymentReferenceNumber ?? "",
      description: selectedRecord.description ?? "",
      status: selectedRecord.status ?? "draft",
    });
  }, [isEditing, selectedRecord]);

  const heroTitle = useMemo(
    () => (isEditing ? "Edit Expense Voucher" : "New Expense Voucher"),
    [isEditing],
  );

  const totalAmount = Math.max(
    Number(formState.amount || 0) +
      Number(formState.taxAmount || 0) -
      Number(formState.deductionAmount || 0),
    0,
  );

  const handleChange = (key, value) => {
    setFormState((currentState) => ({
      ...currentState,
      [key]: value,
    }));
  };

  const handlePaymentModeChange = (value) => {
    const selectedMode = paymentModeOptions.find((record) => record.name === value);

    setFormState((currentState) => ({
      ...currentState,
      paymentModeName: value,
      paymentModeCode: selectedMode?.code ?? "",
    }));
  };

  const handleSubmit = async () => {
    if (
      !formState.expenseTitle.trim() ||
      !formState.categoryId ||
      !formState.partyId ||
      !formState.expenseDate ||
      Number(formState.amount ?? 0) <= 0 ||
      !formState.paymentModeName
    ) {
      setFormError(
        "Expense title, category, party, expense date, amount, and payment mode are required.",
      );
      return;
    }

    setFormError("");

    try {
      if (isEditing) {
        await dispatch(
          updateExpenseEntryRecord({
            expenseId,
            payload: formState,
          }),
        ).unwrap();
      } else {
        await dispatch(createExpenseEntryRecord(formState)).unwrap();
      }

      navigate(`${page.basePath}/entries`);
    } catch {
      // Slice exposes the API error.
    }
  };

  if ((isEditing && detailStatus === "loading" && !selectedRecord) || loadingOptions) {
    return <FullScreenLoader message="Loading expense voucher..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={heroTitle}
        subtitle="Capture voucher-ready expense data with category, party, payment mode, and finance totals in one screen."
        chipLabel={isEditing ? "Update voucher" : "Create voucher"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {formError ? <Alert severity="warning">{formError}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Voucher details</Typography>
            <Typography variant="body2" color="text.secondary">
              Link the expense to a category and party so posting automatically stays cashbook-ready.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Expense Title"
              value={formState.expenseTitle}
              onChange={(event) => handleChange("expenseTitle", event.target.value)}
            />
            <FormTextField
              select
              label="Category"
              value={formState.categoryId}
              onChange={(event) => handleChange("categoryId", event.target.value)}
            >
              {categoryOptions.map((record) => (
                <MenuItem key={record.id} value={record.id}>
                  {record.categoryName}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              select
              label="Party"
              value={formState.partyId}
              onChange={(event) => handleChange("partyId", event.target.value)}
            >
              {partyOptions.map((record) => (
                <MenuItem key={record.id} value={record.id}>
                  {record.partyName}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              type="date"
              label="Voucher Date"
              value={formState.voucherDate}
              onChange={(event) => handleChange("voucherDate", event.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <FormTextField
              type="date"
              label="Expense Date"
              value={formState.expenseDate}
              onChange={(event) => handleChange("expenseDate", event.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <FormTextField
              select
              label="Status"
              value={formState.status}
              onChange={(event) => handleChange("status", event.target.value)}
            >
              {expenseStatusOptions
                .filter((option) => option.value)
                .map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
            </FormTextField>
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Finance details</Typography>
            <Typography variant="body2" color="text.secondary">
              Keep payment metadata and finance totals clear so the voucher can move from draft to posted cleanly.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              type="number"
              label="Base Amount"
              value={formState.amount}
              onChange={(event) => handleChange("amount", event.target.value)}
            />
            <FormTextField
              type="number"
              label="Tax Amount"
              value={formState.taxAmount}
              onChange={(event) => handleChange("taxAmount", event.target.value)}
            />
            <FormTextField
              type="number"
              label="Deduction Amount"
              value={formState.deductionAmount}
              onChange={(event) => handleChange("deductionAmount", event.target.value)}
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              select
              label="Payment Mode"
              value={formState.paymentModeName}
              onChange={(event) => handlePaymentModeChange(event.target.value)}
            >
              {paymentModeOptions.map((record) => (
                <MenuItem key={record.id} value={record.name}>
                  {record.name}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              label="Payment Mode Code"
              value={formState.paymentModeCode}
              onChange={(event) => handleChange("paymentModeCode", event.target.value)}
            />
            <FormTextField
              label="Payment Reference"
              value={formState.paymentReferenceNumber}
              onChange={(event) =>
                handleChange("paymentReferenceNumber", event.target.value)
              }
            />
          </Stack>

          <Paper
            variant="outlined"
            sx={{ p: 2, borderRadius: 3, bgcolor: "rgba(14, 32, 88, 0.02)" }}
          >
            <Stack spacing={0.5}>
              <Typography variant="subtitle2">Computed total</Typography>
              <Typography variant="h6">{formatCurrency(totalAmount)}</Typography>
              <Typography variant="body2" color="text.secondary">
                Total = base amount + tax amount - deduction amount.
              </Typography>
            </Stack>
          </Paper>

          <FormTextField
            label="Description"
            value={formState.description}
            onChange={(event) => handleChange("description", event.target.value)}
            multiline
            minRows={4}
          />
        </Stack>
      </Paper>

      <Paper sx={{ p: 2.5, borderRadius: 4 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} justifyContent="flex-end">
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => navigate(`${page.basePath}/entries`)}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={mutationStatus === "loading"}
          >
            {mutationStatus === "loading"
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Voucher"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default ExpenseEntryFormPage;
