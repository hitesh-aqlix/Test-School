import { useEffect, useState } from "react";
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
  Typography,
} from "@mui/material";

import FormTextField from "../../components/forms/FormTextField";
import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import {
  clearSelectedExamSchedule,
  createExamScheduleRecord,
  fetchExamScheduleById,
  fetchExamTypeOptions,
  updateExamScheduleRecord,
} from "../../features/exams/examsSlice";
import {
  buildExamSchedulePayload,
  createInitialExamScheduleFormValues,
  mapExamScheduleToFormValues,
  validateExamScheduleForm,
} from "../../features/exams/examsHelpers";
import {
  createEmptyExamSubject,
  examScheduleStatusOptions,
} from "../../constants/exams/examsConstants";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const ExamScheduleFormPage = ({ page }) => {
  const { scheduleId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isEditMode = Boolean(scheduleId);
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.exams.schedules,
  );
  const examTypeOptions = useAppSelector((state) => state.exams.examTypeOptions.list);
  const [values, setValues] = useState(createInitialExamScheduleFormValues());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchExamTypeOptions());

    if (!isEditMode) {
      setValues(createInitialExamScheduleFormValues());
      return undefined;
    }

    dispatch(fetchExamScheduleById(scheduleId));

    return () => {
      dispatch(clearSelectedExamSchedule());
    };
  }, [dispatch, isEditMode, scheduleId]);

  useEffect(() => {
    if (isEditMode && selectedRecord?.id === scheduleId) {
      setValues(mapExamScheduleToFormValues(selectedRecord));
    }
  }, [isEditMode, scheduleId, selectedRecord]);

  if (
    isEditMode &&
    (detailStatus === "loading" ||
      (selectedRecord?.id !== scheduleId && detailStatus !== "failed"))
  ) {
    return <FullScreenLoader message="Loading exam schedule..." />;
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

  const handleExamTypeChange = (value) => {
    const option = examTypeOptions.find((item) => item.name === value);
    setValues((current) => ({
      ...current,
      examTypeName: value,
      examTypeCode: option?.code ?? current.examTypeCode,
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next.examTypeName;
      return next;
    });
  };

  const handleSubjectChange = (index, field, value) => {
    setValues((current) => ({
      ...current,
      subjectSchedules: current.subjectSchedules.map((subject, subjectIndex) =>
        subjectIndex === index
          ? {
              ...subject,
              [field]: value,
            }
          : subject,
      ),
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next[`subjectSchedules.${index}.${field}`];
      return next;
    });
  };

  const handleAddSubject = () => {
    setValues((current) => ({
      ...current,
      subjectSchedules: [...current.subjectSchedules, createEmptyExamSubject()],
    }));
  };

  const handleRemoveSubject = (index) => {
    setValues((current) => ({
      ...current,
      subjectSchedules: current.subjectSchedules.filter(
        (_subject, subjectIndex) => subjectIndex !== index,
      ),
    }));
  };

  const handleSubmit = async () => {
    const validationErrors = validateExamScheduleForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const result = isEditMode
        ? await dispatch(
            updateExamScheduleRecord({
              scheduleId,
              payload: buildExamSchedulePayload(values),
            }),
          ).unwrap()
        : await dispatch(
            createExamScheduleRecord(buildExamSchedulePayload(values)),
          ).unwrap();

      navigate(`${page.basePath}/schedules/${result.id}`, {
        replace: true,
      });
    } catch {
      // Slice exposes API errors.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={isEditMode ? "Edit Exam Schedule" : "Create Exam Schedule"}
        subtitle="Configure the exam plan, subject timetable, and marks structure in one reusable workflow."
        chipLabel={isEditMode ? "Edit workflow" : "Create workflow"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {errors.subjectSchedules ? <Alert severity="warning">{errors.subjectSchedules}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Schedule Context</Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                select
                label="Exam Type"
                value={values.examTypeName}
                onChange={(event) => handleExamTypeChange(event.target.value)}
                error={Boolean(errors.examTypeName)}
                helperText={errors.examTypeName}
              >
                {examTypeOptions.map((option) => (
                  <MenuItem key={option.id} value={option.name}>
                    {option.name}
                  </MenuItem>
                ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Exam Type Code"
                value={values.examTypeCode}
                onChange={(event) => handleFieldChange("examTypeCode", event.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Exam Name"
                value={values.examName}
                onChange={(event) => handleFieldChange("examName", event.target.value)}
                error={Boolean(errors.examName)}
                helperText={errors.examName}
              />
            </Grid>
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
                label="Start Date"
                type="date"
                value={values.startDate}
                onChange={(event) => handleFieldChange("startDate", event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="End Date"
                type="date"
                value={values.endDate}
                onChange={(event) => handleFieldChange("endDate", event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                select
                label="Status"
                value={values.status}
                onChange={(event) => handleFieldChange("status", event.target.value)}
              >
                {examScheduleStatusOptions.map((option) => (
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

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.25}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <Stack spacing={0.25}>
              <Typography variant="h6">Subject Schedule</Typography>
              <Typography variant="body2" color="text.secondary">
                Add each subject paper with its date, marks configuration, and teacher mapping.
              </Typography>
            </Stack>
            <Button variant="outlined" startIcon={<AddRoundedIcon />} onClick={handleAddSubject}>
              Add Subject
            </Button>
          </Stack>

          {values.subjectSchedules.map((subject, index) => (
            <Paper
              key={subject.id}
              sx={{
                p: 2,
                borderRadius: 3,
                border: "1px solid rgba(14, 32, 88, 0.08)",
              }}
            >
              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle2">Subject {index + 1}</Typography>
                  {values.subjectSchedules.length > 1 ? (
                    <Button
                      variant="text"
                      color="error"
                      startIcon={<DeleteOutlineRoundedIcon />}
                      onClick={() => handleRemoveSubject(index)}
                    >
                      Remove
                    </Button>
                  ) : null}
                </Stack>

                <Grid container spacing={1.5}>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      required
                      label="Subject Name"
                      value={subject.subjectName}
                      onChange={(event) =>
                        handleSubjectChange(index, "subjectName", event.target.value)
                      }
                      error={Boolean(errors[`subjectSchedules.${index}.subjectName`])}
                      helperText={errors[`subjectSchedules.${index}.subjectName`]}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      label="Subject Code"
                      value={subject.subjectCode}
                      onChange={(event) =>
                        handleSubjectChange(index, "subjectCode", event.target.value)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      required
                      label="Exam Date"
                      type="date"
                      value={subject.examDate}
                      onChange={(event) =>
                        handleSubjectChange(index, "examDate", event.target.value)
                      }
                      InputLabelProps={{ shrink: true }}
                      error={Boolean(errors[`subjectSchedules.${index}.examDate`])}
                      helperText={errors[`subjectSchedules.${index}.examDate`]}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      label="Teacher Name"
                      value={subject.teacherName}
                      onChange={(event) =>
                        handleSubjectChange(index, "teacherName", event.target.value)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      label="Start Time"
                      type="time"
                      value={subject.startTime}
                      onChange={(event) =>
                        handleSubjectChange(index, "startTime", event.target.value)
                      }
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      label="End Time"
                      type="time"
                      value={subject.endTime}
                      onChange={(event) =>
                        handleSubjectChange(index, "endTime", event.target.value)
                      }
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      required
                      label="Max Marks"
                      type="number"
                      value={subject.maxMarks}
                      onChange={(event) =>
                        handleSubjectChange(index, "maxMarks", event.target.value)
                      }
                      error={Boolean(errors[`subjectSchedules.${index}.maxMarks`])}
                      helperText={errors[`subjectSchedules.${index}.maxMarks`]}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      required
                      label="Pass Marks"
                      type="number"
                      value={subject.passMarks}
                      onChange={(event) =>
                        handleSubjectChange(index, "passMarks", event.target.value)
                      }
                      error={Boolean(errors[`subjectSchedules.${index}.passMarks`])}
                      helperText={errors[`subjectSchedules.${index}.passMarks`]}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      label="Employee Code"
                      value={subject.teacherEmployeeCode}
                      onChange={(event) =>
                        handleSubjectChange(index, "teacherEmployeeCode", event.target.value)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormTextField
                      label="Room"
                      value={subject.roomLabel}
                      onChange={(event) =>
                        handleSubjectChange(index, "roomLabel", event.target.value)
                      }
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FormTextField
                      label="Remarks"
                      value={subject.remarks}
                      onChange={(event) =>
                        handleSubjectChange(index, "remarks", event.target.value)
                      }
                    />
                  </Grid>
                </Grid>
              </Stack>
            </Paper>
          ))}
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={1.25}
          justifyContent="space-between"
        >
          <Button variant="text" onClick={() => navigate(`${page.basePath}/schedules`)}>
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
                ? "Update Schedule"
                : "Create Schedule"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default ExamScheduleFormPage;
