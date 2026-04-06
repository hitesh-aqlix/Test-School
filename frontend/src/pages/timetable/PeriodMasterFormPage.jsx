import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  Checkbox,
  FormControl,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  Stack,
  Switch,
  Typography,
} from "@mui/material";

import FormTextField from "../../components/forms/FormTextField";
import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import {
  createPeriodMasterRecord,
  fetchPeriodMasterById,
  updatePeriodMasterRecord,
  clearSelectedPeriodMaster,
} from "../../features/timetable/timetableSlice";
import {
  buildPeriodPayload,
  mapPeriodRecordToFormValues,
  validatePeriodForm,
} from "../../features/timetable/timetableHelpers";
import {
  createInitialPeriodFormValues,
  dayOptions,
  timetableStatusOptions,
} from "../../constants/timetable/timetableConstants";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const PeriodMasterFormPage = ({ page }) => {
  const { periodId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.timetable.periodMasters,
  );
  const isEditMode = Boolean(periodId);
  const [values, setValues] = useState(createInitialPeriodFormValues());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isEditMode) {
      setValues(createInitialPeriodFormValues());
      return undefined;
    }

    dispatch(fetchPeriodMasterById(periodId));

    return () => {
      dispatch(clearSelectedPeriodMaster());
    };
  }, [dispatch, isEditMode, periodId]);

  useEffect(() => {
    if (isEditMode && selectedRecord?.id === periodId) {
      setValues(mapPeriodRecordToFormValues(selectedRecord));
    }
  }, [isEditMode, periodId, selectedRecord]);

  if (
    isEditMode &&
    (detailStatus === "loading" ||
      (selectedRecord?.id !== periodId && detailStatus !== "failed"))
  ) {
    return <FullScreenLoader message="Loading period master..." />;
  }

  const handleChange = (field, value) => {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async () => {
    const validationErrors = validatePeriodForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const result = isEditMode
        ? await dispatch(
            updatePeriodMasterRecord({
              periodId,
              payload: buildPeriodPayload(values),
            }),
          ).unwrap()
        : await dispatch(
            createPeriodMasterRecord(buildPeriodPayload(values)),
          ).unwrap();

      navigate(`${page.basePath}/periods/${result.id}`, {
        replace: true,
      });
    } catch {
      // Slice exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={isEditMode ? "Edit Period Master" : "Add Period Master"}
        subtitle="Create a reusable period definition for timetable planning and weekly slot alignment."
        chipLabel={isEditMode ? "Edit workflow" : "Create workflow"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Academic Year"
              value={values.academicYear}
              onChange={(event) => handleChange("academicYear", event.target.value)}
              error={Boolean(errors.academicYear)}
              helperText={errors.academicYear}
            />
            <FormTextField
              label="Period Name"
              value={values.periodName}
              onChange={(event) => handleChange("periodName", event.target.value)}
              error={Boolean(errors.periodName)}
              helperText={errors.periodName}
            />
            <FormTextField
              label="Period Code"
              value={values.periodCode}
              onChange={(event) => handleChange("periodCode", event.target.value)}
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Order"
              type="number"
              value={values.orderIndex}
              onChange={(event) => handleChange("orderIndex", event.target.value)}
              error={Boolean(errors.orderIndex)}
              helperText={errors.orderIndex}
            />
            <FormTextField
              label="Start Time"
              type="time"
              value={values.startTime}
              onChange={(event) => handleChange("startTime", event.target.value)}
              InputLabelProps={{ shrink: true }}
              error={Boolean(errors.startTime)}
              helperText={errors.startTime}
            />
            <FormTextField
              label="End Time"
              type="time"
              value={values.endTime}
              onChange={(event) => handleChange("endTime", event.target.value)}
              InputLabelProps={{ shrink: true }}
              error={Boolean(errors.endTime)}
              helperText={errors.endTime}
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormControl fullWidth size="small">
              <InputLabel id="applicable-days-label">Applicable Days</InputLabel>
              <Select
                labelId="applicable-days-label"
                multiple
                value={values.applicableDays}
                onChange={(event) => handleChange("applicableDays", event.target.value)}
                input={<OutlinedInput label="Applicable Days" />}
                renderValue={(selected) =>
                  selected
                    .map((value) => dayOptions.find((option) => option.value === value)?.label ?? value)
                    .join(", ")
                }
              >
                {dayOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    <Checkbox checked={values.applicableDays.includes(option.value)} />
                    <ListItemText primary={option.label} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormTextField
              select
              label="Status"
              value={values.status}
              onChange={(event) => handleChange("status", event.target.value)}
            >
              {timetableStatusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>

          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack spacing={0.25}>
              <Typography variant="subtitle2">Break Period</Typography>
              <Typography variant="body2" color="text.secondary">
                Mark this period as a break or lunch slot if no subject should be assigned.
              </Typography>
            </Stack>
            <Switch
              checked={values.isBreak}
              onChange={(event) => handleChange("isBreak", event.target.checked)}
            />
          </Stack>

          <FormTextField
            label="Description"
            multiline
            rows={4}
            value={values.description}
            onChange={(event) => handleChange("description", event.target.value)}
          />
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={1.25}
          justifyContent="space-between"
        >
          <Button variant="text" onClick={() => navigate(`${page.basePath}/periods`)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={mutationStatus === "loading"}
          >
            {mutationStatus === "loading"
              ? "Saving..."
              : isEditMode
                ? "Update Period"
                : "Create Period"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default PeriodMasterFormPage;
