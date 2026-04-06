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
import ExpenseStatusChip from "../../features/expenses/components/ExpenseStatusChip";
import {
  expenseCategoryStatusOptions,
} from "../../features/expenses/expensesHelpers";
import {
  clearExpenseSelection,
  createExpenseCategoryRecord,
  fetchExpenseCategoryById,
  updateExpenseCategoryRecord,
} from "../../features/expenses/expensesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const buildInitialState = () => ({
  categoryName: "",
  categoryCode: "",
  description: "",
  status: "active",
});

const ExpenseCategoryFormPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { categoryId } = useParams();
  const isEditing = Boolean(categoryId);
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.expenses.categories,
  );
  const [formState, setFormState] = useState(buildInitialState);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (isEditing) {
      dispatch(fetchExpenseCategoryById(categoryId));
    }

    return () => {
      dispatch(clearExpenseSelection("categories"));
    };
  }, [categoryId, dispatch, isEditing]);

  useEffect(() => {
    if (!isEditing || !selectedRecord) {
      return;
    }

    setFormState({
      categoryName: selectedRecord.categoryName ?? "",
      categoryCode: selectedRecord.categoryCode ?? "",
      description: selectedRecord.description ?? "",
      status: selectedRecord.status ?? "active",
    });
  }, [isEditing, selectedRecord]);

  const heroTitle = useMemo(
    () => (isEditing ? "Edit Expense Category" : "New Expense Category"),
    [isEditing],
  );

  const handleChange = (key, value) => {
    setFormState((currentState) => ({
      ...currentState,
      [key]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!formState.categoryName.trim()) {
      setFormError("Category name is required.");
      return;
    }

    setFormError("");

    try {
      if (isEditing) {
        await dispatch(
          updateExpenseCategoryRecord({
            categoryId,
            payload: formState,
          }),
        ).unwrap();
      } else {
        await dispatch(createExpenseCategoryRecord(formState)).unwrap();
      }

      navigate(`${page.basePath}/categories`);
    } catch {
      // Slice exposes the API error.
    }
  };

  if (isEditing && detailStatus === "loading" && !selectedRecord) {
    return <FullScreenLoader message="Loading expense category..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={heroTitle}
        subtitle="Define a reusable finance head so expense vouchers and reports stay neatly grouped."
        chipLabel={isEditing ? "Update category" : "Create category"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {formError ? <Alert severity="warning">{formError}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Category details</Typography>
            <Typography variant="body2" color="text.secondary">
              Keep category naming precise so expenses remain cleanly grouped in summaries and cashbook screens.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Category Name"
              value={formState.categoryName}
              onChange={(event) => handleChange("categoryName", event.target.value)}
            />
            <FormTextField
              label="Category Code"
              value={formState.categoryCode}
              onChange={(event) => handleChange("categoryCode", event.target.value)}
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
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
            <Stack justifyContent="center" sx={{ minWidth: 140 }}>
              <ExpenseStatusChip value={formState.status} />
            </Stack>
          </Stack>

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
            onClick={() => navigate(`${page.basePath}/categories`)}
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
                : "Create Category"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default ExpenseCategoryFormPage;
