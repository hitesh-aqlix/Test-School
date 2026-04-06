import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import {
  Alert,
  Button,
  Grid,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Typography,
} from "@mui/material";

import FormTextField from "../../components/forms/FormTextField";
import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import {
  clearSelectedClassTimetable,
  createClassTimetableRecord,
  fetchClassTimetableById,
  fetchPeriodMasterOptions,
  updateClassTimetableRecord,
} from "../../features/timetable/timetableSlice";
import {
  buildClassTimetablePayload,
  getDayLabel,
  mapClassTimetableRecordToFormValues,
  validateClassTimetableForm,
} from "../../features/timetable/timetableHelpers";
import {
  createEmptyWeeklySlot,
  createInitialClassTimetableFormValues,
  dayOptions,
  timetableStatusOptions,
} from "../../constants/timetable/timetableConstants";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const ClassTimetableFormPage = ({ page }) => {
  const { timetableId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isEditMode = Boolean(timetableId);
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.timetable.classTimetables,
  );
  const periodOptions = useAppSelector((state) => state.timetable.periodOptions.list);
  const [values, setValues] = useState(createInitialClassTimetableFormValues());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchPeriodMasterOptions());

    if (!isEditMode) {
      setValues(createInitialClassTimetableFormValues());
      return undefined;
    }

    dispatch(fetchClassTimetableById(timetableId));

    return () => {
      dispatch(clearSelectedClassTimetable());
    };
  }, [dispatch, isEditMode, timetableId]);

  useEffect(() => {
    if (isEditMode && selectedRecord?.id === timetableId) {
      setValues(mapClassTimetableRecordToFormValues(selectedRecord));
    }
  }, [isEditMode, selectedRecord, timetableId]);

  const groupedSlots = useMemo(
    () =>
      dayOptions.reduce((grouped, option) => {
        grouped[option.value] = values.weeklySlots
          .filter((slot) => slot.dayOfWeek === option.value)
          .sort((left, right) => Number(left.periodOrder || 0) - Number(right.periodOrder || 0));
        return grouped;
      }, {}),
    [values.weeklySlots],
  );

  if (
    isEditMode &&
    (detailStatus === "loading" ||
      (selectedRecord?.id !== timetableId && detailStatus !== "failed"))
  ) {
    return <FullScreenLoader message="Loading class timetable..." />;
  }

  const handleFieldChange = (field, value) => {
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

  const handleSlotChange = (slotId, field, value) => {
    setValues((current) => ({
      ...current,
      weeklySlots: current.weeklySlots.map((slot) => {
        if (slot.id !== slotId) {
          return slot;
        }

        if (field === "periodMaster") {
          const periodRecord = periodOptions.find((option) => option.id === value);

          return {
            ...slot,
            periodMaster: value,
            periodName: periodRecord?.periodName ?? slot.periodName,
            periodCode: periodRecord?.periodCode ?? slot.periodCode,
            periodOrder: periodRecord?.orderIndex ?? slot.periodOrder,
            startTime: periodRecord?.startTime ?? slot.startTime,
            endTime: periodRecord?.endTime ?? slot.endTime,
            isBreak: Boolean(periodRecord?.isBreak ?? slot.isBreak),
          };
        }

        return {
          ...slot,
          [field]: value,
        };
      }),
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next[`weeklySlots.${slotId}.${field}`];
      return next;
    });
  };

  const handleAddSlot = (dayOfWeek) => {
    setValues((current) => ({
      ...current,
      weeklySlots: [...current.weeklySlots, createEmptyWeeklySlot(dayOfWeek)],
    }));
  };

  const handleRemoveSlot = (slotId) => {
    setValues((current) => ({
      ...current,
      weeklySlots: current.weeklySlots.filter((slot) => slot.id !== slotId),
    }));
  };

  const handleSubmit = async () => {
    const validationErrors = validateClassTimetableForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const result = isEditMode
        ? await dispatch(
            updateClassTimetableRecord({
              timetableId,
              payload: buildClassTimetablePayload(values),
            }),
          ).unwrap()
        : await dispatch(
            createClassTimetableRecord(buildClassTimetablePayload(values)),
          ).unwrap();

      navigate(`${page.basePath}/class/${result.id}`, {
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
        title={isEditMode ? "Edit Class Timetable" : "Create Class Timetable"}
        subtitle="Define the weekly class schedule, subject slots, and teacher allocation in one structured workflow."
        chipLabel={isEditMode ? "Edit workflow" : "Create workflow"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {errors.weeklySlots ? <Alert severity="warning">{errors.weeklySlots}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Timetable Context</Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Academic Year"
                value={values.academicYear}
                onChange={(event) => handleFieldChange("academicYear", event.target.value)}
                error={Boolean(errors.academicYear)}
                helperText={errors.academicYear}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Class"
                value={values.className}
                onChange={(event) => handleFieldChange("className", event.target.value)}
                error={Boolean(errors.className)}
                helperText={errors.className}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Section"
                value={values.section}
                onChange={(event) => handleFieldChange("section", event.target.value)}
                error={Boolean(errors.section)}
                helperText={errors.section}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Room Label"
                value={values.roomLabel}
                onChange={(event) => handleFieldChange("roomLabel", event.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Effective From"
                type="date"
                value={values.effectiveFrom}
                onChange={(event) => handleFieldChange("effectiveFrom", event.target.value)}
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors.effectiveFrom)}
                helperText={errors.effectiveFrom}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Effective To"
                type="date"
                value={values.effectiveTo}
                onChange={(event) => handleFieldChange("effectiveTo", event.target.value)}
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors.effectiveTo)}
                helperText={errors.effectiveTo}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                select
                label="Status"
                value={values.status}
                onChange={(event) => handleFieldChange("status", event.target.value)}
              >
                {timetableStatusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12}>
              <FormTextField
                label="Notes"
                multiline
                rows={3}
                value={values.notes}
                onChange={(event) => handleFieldChange("notes", event.target.value)}
              />
            </Grid>
          </Grid>
        </Stack>
      </Paper>

      {dayOptions.slice(0, 6).map((day) => (
        <Paper key={day.value} sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={1.25}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "center" }}
            >
              <Stack spacing={0.25}>
                <Typography variant="h6">{getDayLabel(day.value)}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Configure the subject, teacher, room, and timing for this day.
                </Typography>
              </Stack>
              <Button
                variant="outlined"
                startIcon={<AddRoundedIcon />}
                onClick={() => handleAddSlot(day.value)}
              >
                Add Slot
              </Button>
            </Stack>

            {groupedSlots[day.value].map((slot) => (
              <Paper key={slot.id} sx={{ p: 2, borderRadius: 3, border: "1px solid rgba(14, 32, 88, 0.08)" }}>
                <Stack spacing={1.5}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="subtitle2">
                      Slot {slot.periodOrder || "New"}
                    </Typography>
                    <Button
                      variant="text"
                      color="error"
                      startIcon={<DeleteOutlineRoundedIcon />}
                      onClick={() => handleRemoveSlot(slot.id)}
                    >
                      Remove
                    </Button>
                  </Stack>

                  <Grid container spacing={1.5}>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        select
                        label="Period Master"
                        value={slot.periodMaster}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "periodMaster", event.target.value)
                        }
                      >
                        <MenuItem value="">Manual slot</MenuItem>
                        {periodOptions.map((option) => (
                          <MenuItem key={option.id} value={option.id}>
                            {option.periodName} | {option.startTime} - {option.endTime}
                          </MenuItem>
                        ))}
                      </FormTextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        required
                        label="Period Name"
                        value={slot.periodName}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "periodName", event.target.value)
                        }
                        error={Boolean(errors[`weeklySlots.${slot.id}.periodName`])}
                        helperText={errors[`weeklySlots.${slot.id}.periodName`]}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        required
                        label="Order"
                        type="number"
                        value={slot.periodOrder}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "periodOrder", event.target.value)
                        }
                        error={Boolean(errors[`weeklySlots.${slot.id}.periodOrder`])}
                        helperText={errors[`weeklySlots.${slot.id}.periodOrder`]}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        required
                        label="Start Time"
                        type="time"
                        value={slot.startTime}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "startTime", event.target.value)
                        }
                        InputLabelProps={{ shrink: true }}
                        error={Boolean(errors[`weeklySlots.${slot.id}.startTime`])}
                        helperText={errors[`weeklySlots.${slot.id}.startTime`]}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        required
                        label="End Time"
                        type="time"
                        value={slot.endTime}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "endTime", event.target.value)
                        }
                        InputLabelProps={{ shrink: true }}
                        error={Boolean(errors[`weeklySlots.${slot.id}.endTime`])}
                        helperText={errors[`weeklySlots.${slot.id}.endTime`]}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        required
                        label="Subject Name"
                        value={slot.subjectName}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "subjectName", event.target.value)
                        }
                        error={Boolean(errors[`weeklySlots.${slot.id}.subjectName`])}
                        helperText={errors[`weeklySlots.${slot.id}.subjectName`]}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        label="Subject Code"
                        value={slot.subjectCode}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "subjectCode", event.target.value)
                        }
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        required
                        label="Teacher Name"
                        value={slot.teacherName}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "teacherName", event.target.value)
                        }
                        error={Boolean(errors[`weeklySlots.${slot.id}.teacherName`])}
                        helperText={errors[`weeklySlots.${slot.id}.teacherName`]}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        label="Employee Code"
                        value={slot.teacherEmployeeCode}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "teacherEmployeeCode", event.target.value)
                        }
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        label="Room"
                        value={slot.roomLabel}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "roomLabel", event.target.value)
                        }
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormTextField
                        label="Remarks"
                        value={slot.remarks}
                        onChange={(event) =>
                          handleSlotChange(slot.id, "remarks", event.target.value)
                        }
                      />
                    </Grid>
                  </Grid>

                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack spacing={0.25}>
                      <Typography variant="subtitle2">Break Slot</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Use this for lunch, transition, or assembly periods without subject delivery.
                      </Typography>
                    </Stack>
                    <Switch
                      checked={slot.isBreak}
                      onChange={(event) =>
                        handleSlotChange(slot.id, "isBreak", event.target.checked)
                      }
                    />
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        </Paper>
      ))}

      <Paper sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={1.25}
          justifyContent="space-between"
        >
          <Button variant="text" onClick={() => navigate(`${page.basePath}/class`)}>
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
                ? "Update Timetable"
                : "Create Timetable"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default ClassTimetableFormPage;
