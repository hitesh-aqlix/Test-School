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
  expenseCategoryStatusOptions,
  partyTypeOptions,
} from "../../features/expenses/expensesHelpers";
import {
  clearExpenseSelection,
  createExpensePartyRecord,
  fetchExpensePartyById,
  updateExpensePartyRecord,
} from "../../features/expenses/expensesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const buildInitialState = () => ({
  partyName: "",
  partyCode: "",
  partyType: "vendor",
  contactPerson: "",
  phoneNumber: "",
  alternatePhoneNumber: "",
  email: "",
  taxIdentifier: "",
  address: "",
  city: "",
  state: "",
  country: "",
  pincode: "",
  bankMetadata: {
    bankName: "",
    accountHolderName: "",
    accountNumberMasked: "",
    ifscCode: "",
    upiId: "",
  },
  notes: "",
  status: "active",
});

const ExpensePartyFormPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { partyId } = useParams();
  const isEditing = Boolean(partyId);
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.expenses.parties,
  );
  const [formState, setFormState] = useState(buildInitialState);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (isEditing) {
      dispatch(fetchExpensePartyById(partyId));
    }

    return () => {
      dispatch(clearExpenseSelection("parties"));
    };
  }, [dispatch, isEditing, partyId]);

  useEffect(() => {
    if (!isEditing || !selectedRecord) {
      return;
    }

    setFormState({
      partyName: selectedRecord.partyName ?? "",
      partyCode: selectedRecord.partyCode ?? "",
      partyType: selectedRecord.partyType ?? "vendor",
      contactPerson: selectedRecord.contactPerson ?? "",
      phoneNumber: selectedRecord.phoneNumber ?? "",
      alternatePhoneNumber: selectedRecord.alternatePhoneNumber ?? "",
      email: selectedRecord.email ?? "",
      taxIdentifier: selectedRecord.taxIdentifier ?? "",
      address: selectedRecord.address ?? "",
      city: selectedRecord.city ?? "",
      state: selectedRecord.state ?? "",
      country: selectedRecord.country ?? "",
      pincode: selectedRecord.pincode ?? "",
      bankMetadata: {
        bankName: selectedRecord.bankMetadata?.bankName ?? "",
        accountHolderName: selectedRecord.bankMetadata?.accountHolderName ?? "",
        accountNumberMasked: selectedRecord.bankMetadata?.accountNumberMasked ?? "",
        ifscCode: selectedRecord.bankMetadata?.ifscCode ?? "",
        upiId: selectedRecord.bankMetadata?.upiId ?? "",
      },
      notes: selectedRecord.notes ?? "",
      status: selectedRecord.status ?? "active",
    });
  }, [isEditing, selectedRecord]);

  const heroTitle = useMemo(
    () => (isEditing ? "Edit Expense Party" : "New Expense Party"),
    [isEditing],
  );

  const handleChange = (key, value) => {
    setFormState((currentState) => ({
      ...currentState,
      [key]: value,
    }));
  };

  const handleBankChange = (key, value) => {
    setFormState((currentState) => ({
      ...currentState,
      bankMetadata: {
        ...currentState.bankMetadata,
        [key]: value,
      },
    }));
  };

  const handleSubmit = async () => {
    if (!formState.partyName.trim()) {
      setFormError("Party name is required.");
      return;
    }

    setFormError("");

    try {
      if (isEditing) {
        await dispatch(
          updateExpensePartyRecord({
            partyId,
            payload: formState,
          }),
        ).unwrap();
      } else {
        await dispatch(createExpensePartyRecord(formState)).unwrap();
      }

      navigate(`${page.basePath}/parties`);
    } catch {
      // Slice exposes the API error.
    }
  };

  if (isEditing && detailStatus === "loading" && !selectedRecord) {
    return <FullScreenLoader message="Loading expense party..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={heroTitle}
        subtitle="Maintain finance counterparties so expense vouchers can capture clean contact and bank metadata."
        chipLabel={isEditing ? "Update party" : "Create party"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {formError ? <Alert severity="warning">{formError}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Party details</Typography>
            <Typography variant="body2" color="text.secondary">
              Capture the basic finance party profile used by expense entry and voucher reporting.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Party Name"
              value={formState.partyName}
              onChange={(event) => handleChange("partyName", event.target.value)}
            />
            <FormTextField
              label="Party Code"
              value={formState.partyCode}
              onChange={(event) => handleChange("partyCode", event.target.value)}
            />
            <FormTextField
              select
              label="Party Type"
              value={formState.partyType}
              onChange={(event) => handleChange("partyType", event.target.value)}
            >
              {partyTypeOptions.filter((option) => option.value).map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Contact Person"
              value={formState.contactPerson}
              onChange={(event) => handleChange("contactPerson", event.target.value)}
            />
            <FormTextField
              label="Phone Number"
              value={formState.phoneNumber}
              onChange={(event) => handleChange("phoneNumber", event.target.value)}
            />
            <FormTextField
              label="Alternate Phone"
              value={formState.alternatePhoneNumber}
              onChange={(event) =>
                handleChange("alternatePhoneNumber", event.target.value)
              }
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Email"
              value={formState.email}
              onChange={(event) => handleChange("email", event.target.value)}
            />
            <FormTextField
              label="Tax Identifier"
              value={formState.taxIdentifier}
              onChange={(event) => handleChange("taxIdentifier", event.target.value)}
            />
            <FormTextField
              select
              label="Status"
              value={formState.status}
              onChange={(event) => handleChange("status", event.target.value)}
            >
              {expenseCategoryStatusOptions
                .filter((option) => option.value)
                .map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
            </FormTextField>
          </Stack>

          <FormTextField
            label="Address"
            value={formState.address}
            onChange={(event) => handleChange("address", event.target.value)}
            multiline
            minRows={3}
          />

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="City"
              value={formState.city}
              onChange={(event) => handleChange("city", event.target.value)}
            />
            <FormTextField
              label="State"
              value={formState.state}
              onChange={(event) => handleChange("state", event.target.value)}
            />
            <FormTextField
              label="Country"
              value={formState.country}
              onChange={(event) => handleChange("country", event.target.value)}
            />
            <FormTextField
              label="Pincode"
              value={formState.pincode}
              onChange={(event) => handleChange("pincode", event.target.value)}
            />
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Bank metadata</Typography>
            <Typography variant="body2" color="text.secondary">
              Store payment-routing details so vouchers can stay payment-ready without external integrations.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Bank Name"
              value={formState.bankMetadata.bankName}
              onChange={(event) => handleBankChange("bankName", event.target.value)}
            />
            <FormTextField
              label="Account Holder Name"
              value={formState.bankMetadata.accountHolderName}
              onChange={(event) =>
                handleBankChange("accountHolderName", event.target.value)
              }
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Account Number"
              value={formState.bankMetadata.accountNumberMasked}
              onChange={(event) =>
                handleBankChange("accountNumberMasked", event.target.value)
              }
            />
            <FormTextField
              label="IFSC Code"
              value={formState.bankMetadata.ifscCode}
              onChange={(event) => handleBankChange("ifscCode", event.target.value)}
            />
            <FormTextField
              label="UPI ID"
              value={formState.bankMetadata.upiId}
              onChange={(event) => handleBankChange("upiId", event.target.value)}
            />
          </Stack>

          <FormTextField
            label="Notes"
            value={formState.notes}
            onChange={(event) => handleChange("notes", event.target.value)}
            multiline
            minRows={3}
          />
        </Stack>
      </Paper>

      <Paper sx={{ p: 2.5, borderRadius: 4 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} justifyContent="flex-end">
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => navigate(`${page.basePath}/parties`)}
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
                : "Create Party"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default ExpensePartyFormPage;
