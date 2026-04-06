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
import FeeItemsEditor from "../../features/fees/components/FeeItemsEditor";
import {
  feeBillingCycleOptions,
  feeStatusOptions,
  mapFeeItemsForForm,
} from "../../features/fees/feesHelpers";
import {
  clearSelectedFeeStructure,
  createFeeStructureRecord,
  fetchFeeStructureById,
  updateFeeStructureRecord,
} from "../../features/fees/feesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const buildInitialState = () => ({
  title: "",
  code: "",
  academicYear: "",
  className: "",
  section: "",
  billingCycle: "term",
  dueDate: "",
  description: "",
  status: "active",
  feeItems: mapFeeItemsForForm(),
});

const validateStructureForm = (formState) => {
  if (!formState.title || !formState.academicYear || !formState.className) {
    return "Title, academic year, and class name are required.";
  }

  if ((formState.feeItems ?? []).length === 0) {
    return "At least one fee head is required.";
  }

  if (
    formState.feeItems.some(
      (item) => !item.feeTypeName || Number(item.amount ?? 0) <= 0,
    )
  ) {
    return "Each fee item needs a name and an amount greater than zero.";
  }

  return "";
};

const FeeStructureFormPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { structureId } = useParams();
  const isEditing = Boolean(structureId);
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.fees.structures,
  );
  const [formState, setFormState] = useState(buildInitialState);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (isEditing) {
      dispatch(fetchFeeStructureById(structureId));
    }

    return () => {
      dispatch(clearSelectedFeeStructure());
    };
  }, [dispatch, isEditing, structureId]);

  useEffect(() => {
    if (!selectedRecord || !isEditing) {
      return;
    }

    setFormState({
      title: selectedRecord.title ?? "",
      code: selectedRecord.code ?? "",
      academicYear: selectedRecord.academicYear ?? "",
      className: selectedRecord.className ?? "",
      section: selectedRecord.section ?? "",
      billingCycle: selectedRecord.billingCycle ?? "term",
      dueDate: selectedRecord.dueDate?.slice?.(0, 10) ?? "",
      description: selectedRecord.description ?? "",
      status: selectedRecord.status ?? "active",
      feeItems: mapFeeItemsForForm(selectedRecord.feeItems),
    });
  }, [isEditing, selectedRecord]);

  const heroTitle = useMemo(
    () => (isEditing ? "Edit Fee Structure" : "New Fee Structure"),
    [isEditing],
  );

  const handleChange = (key, value) => {
    setFormState((currentState) => ({
      ...currentState,
      [key]: value,
    }));
  };

  const handleSubmit = async () => {
    const nextError = validateStructureForm(formState);

    if (nextError) {
      setFormError(nextError);
      return;
    }

    setFormError("");

    try {
      if (isEditing) {
        await dispatch(
          updateFeeStructureRecord({
            structureId,
            payload: formState,
          }),
        ).unwrap();
      } else {
        await dispatch(createFeeStructureRecord(formState)).unwrap();
      }

      navigate(`${page.basePath}/structures`);
    } catch {
      // The slice exposes the API error.
    }
  };

  if (isEditing && detailStatus === "loading" && !selectedRecord) {
    return <FullScreenLoader message="Loading fee structure..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={heroTitle}
        subtitle="Build a reusable billing template with fee heads, academic mapping, and due date controls."
        chipLabel={isEditing ? "Update structure" : "Create structure"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {formError ? <Alert severity="warning">{formError}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Structure details</Typography>
            <Typography variant="body2" color="text.secondary">
              Keep fee definitions clear so assignments and collections remain accurate downstream.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Structure Title"
              value={formState.title}
              onChange={(event) => handleChange("title", event.target.value)}
            />
            <FormTextField
              label="Code"
              value={formState.code}
              onChange={(event) => handleChange("code", event.target.value)}
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Academic Year"
              value={formState.academicYear}
              onChange={(event) => handleChange("academicYear", event.target.value)}
            />
            <FormTextField
              label="Class"
              value={formState.className}
              onChange={(event) => handleChange("className", event.target.value)}
            />
            <FormTextField
              label="Section"
              value={formState.section}
              onChange={(event) => handleChange("section", event.target.value)}
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              select
              label="Billing Cycle"
              value={formState.billingCycle}
              onChange={(event) => handleChange("billingCycle", event.target.value)}
            >
              {feeBillingCycleOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              label="Due Date"
              type="date"
              value={formState.dueDate}
              onChange={(event) => handleChange("dueDate", event.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <FormTextField
              select
              label="Status"
              value={formState.status}
              onChange={(event) => handleChange("status", event.target.value)}
            >
              {feeStatusOptions.filter((option) => option.value).map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>

          <FormTextField
            label="Description"
            value={formState.description}
            onChange={(event) => handleChange("description", event.target.value)}
            multiline
            minRows={3}
          />
        </Stack>
      </Paper>

      <FeeItemsEditor
        items={formState.feeItems}
        onChange={(feeItems) => handleChange("feeItems", feeItems)}
      />

      <Paper sx={{ p: 2.5, borderRadius: 4 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} justifyContent="flex-end">
          <Button variant="outlined" color="inherit" onClick={() => navigate(`${page.basePath}/structures`)}>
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
                : "Create Structure"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default FeeStructureFormPage;
