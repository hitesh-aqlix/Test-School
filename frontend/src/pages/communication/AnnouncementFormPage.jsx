import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Autocomplete,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Grid,
  MenuItem,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";

import FormTextField from "../../components/forms/FormTextField";
import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import {
  audienceRoleOptions,
  communicationAudienceScopeOptions,
  communicationCategoryOptions,
  communicationPriorityOptions,
  communicationStatusOptions,
} from "../../constants/communication/communicationConstants";
import {
  clearSelectedAnnouncement,
  createAnnouncementRecord,
  fetchAnnouncementById,
  fetchCommunicationStaffTargets,
  fetchCommunicationStudentTargets,
  updateAnnouncementRecord,
} from "../../features/communication/communicationSlice";
import {
  buildAnnouncementPayload,
  createInitialAnnouncementFormValues,
  mapAnnouncementToFormValues,
  validateAnnouncementForm,
} from "../../features/communication/communicationHelpers";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const mergeOptions = (selected = [], options = []) => {
  const optionMap = new Map();
  [...selected, ...options].forEach((option) => {
    if (option?.id) {
      optionMap.set(option.id, option);
    }
  });

  return [...optionMap.values()];
};

const AnnouncementFormPage = ({ page }) => {
  const { announcementId } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const isEditMode = Boolean(announcementId);
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.communication.announcements,
  );
  const targetOptions = useAppSelector((state) => state.communication.targetOptions);
  const [values, setValues] = useState(createInitialAnnouncementFormValues());
  const [errors, setErrors] = useState({});
  const [studentSearch, setStudentSearch] = useState("");
  const [staffSearch, setStaffSearch] = useState("");

  useEffect(() => {
    dispatch(fetchCommunicationStudentTargets({ search: "" }));
    dispatch(fetchCommunicationStaffTargets({ search: "" }));

    if (!isEditMode) {
      setValues(createInitialAnnouncementFormValues());
      return undefined;
    }

    dispatch(fetchAnnouncementById(announcementId));

    return () => {
      dispatch(clearSelectedAnnouncement());
    };
  }, [announcementId, dispatch, isEditMode]);

  useEffect(() => {
    if (isEditMode && selectedRecord?.id === announcementId) {
      setValues(mapAnnouncementToFormValues(selectedRecord));
    }
  }, [announcementId, isEditMode, selectedRecord]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchCommunicationStudentTargets({ search: studentSearch }));
    }, 250);

    return () => clearTimeout(timer);
  }, [dispatch, studentSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchCommunicationStaffTargets({ search: staffSearch }));
    }, 250);

    return () => clearTimeout(timer);
  }, [dispatch, staffSearch]);

  const roleValue = useMemo(
    () =>
      audienceRoleOptions.filter((option) =>
        values.audience.roles.includes(option.value),
      ),
    [values.audience.roles],
  );

  const studentOptions = useMemo(
    () =>
      mergeOptions(
        values.audienceTargets.students,
        targetOptions.students,
      ),
    [targetOptions.students, values.audienceTargets.students],
  );

  const staffOptions = useMemo(
    () =>
      mergeOptions(values.audienceTargets.staff, targetOptions.staff),
    [targetOptions.staff, values.audienceTargets.staff],
  );

  const selectedStudents = useMemo(
    () =>
      studentOptions.filter((option) =>
        values.audience.studentIds.includes(option.id),
      ),
    [studentOptions, values.audience.studentIds],
  );

  const selectedStaff = useMemo(
    () =>
      staffOptions.filter((option) =>
        values.audience.staffIds.includes(option.id),
      ),
    [staffOptions, values.audience.staffIds],
  );

  if (
    isEditMode &&
    (detailStatus === "loading" ||
      (selectedRecord?.id !== announcementId && detailStatus !== "failed"))
  ) {
    return <FullScreenLoader message="Loading announcement..." />;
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

  const handleNestedFieldChange = (group, field, value) => {
    setValues((current) => ({
      ...current,
      [group]: {
        ...current[group],
        [field]: value,
      },
    }));
  };

  const handleAudienceScopeChange = (scope) => {
    setValues((current) => ({
      ...current,
      audience: {
        scope,
        roles: scope === "all" ? [] : current.audience.roles,
        studentIds: scope === "all" ? [] : current.audience.studentIds,
        staffIds: scope === "all" ? [] : current.audience.staffIds,
      },
    }));
  };

  const handleSubmit = async () => {
    const validationErrors = validateAnnouncementForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const result = isEditMode
        ? await dispatch(
            updateAnnouncementRecord({
              announcementId,
              payload: buildAnnouncementPayload(values),
            }),
          ).unwrap()
        : await dispatch(
            createAnnouncementRecord(buildAnnouncementPayload(values)),
          ).unwrap();

      navigate(`${page.basePath}/${result.id}`, { replace: true });
    } catch {
      // Slice exposes API errors.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={isEditMode ? "Edit Announcement" : "Create Announcement"}
        subtitle="Configure the message, target audience, dashboard visibility, and channel readiness in one workflow."
        chipLabel={isEditMode ? "Edit workflow" : "Create workflow"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {errors.audienceRoles ? <Alert severity="warning">{errors.audienceRoles}</Alert> : null}
      {errors.audienceStudents ? <Alert severity="warning">{errors.audienceStudents}</Alert> : null}
      {errors.audienceStaff ? <Alert severity="warning">{errors.audienceStaff}</Alert> : null}
      {errors.audienceMixed ? <Alert severity="warning">{errors.audienceMixed}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Message content</Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Title"
                value={values.title}
                onChange={(event) => handleFieldChange("title", event.target.value)}
                error={Boolean(errors.title)}
                helperText={errors.title}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                select
                label="Status"
                value={values.status}
                onChange={(event) => handleFieldChange("status", event.target.value)}
              >
                {communicationStatusOptions
                  .filter((option) => option.value)
                  .map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Summary"
                value={values.summary}
                onChange={(event) => handleFieldChange("summary", event.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                select
                label="Category"
                value={values.category}
                onChange={(event) => handleFieldChange("category", event.target.value)}
              >
                {communicationCategoryOptions
                  .filter((option) => option.value)
                  .map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                select
                label="Priority"
                value={values.priority}
                onChange={(event) => handleFieldChange("priority", event.target.value)}
              >
                {communicationPriorityOptions
                  .filter((option) => option.value)
                  .map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12}>
              <FormTextField
                multiline
                rows={8}
                label="Content"
                value={values.content}
                onChange={(event) => handleFieldChange("content", event.target.value)}
                error={Boolean(errors.content)}
                helperText={errors.content}
              />
            </Grid>
          </Grid>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Audience targeting</Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                select
                label="Audience Scope"
                value={values.audience.scope}
                onChange={(event) => handleAudienceScopeChange(event.target.value)}
              >
                {communicationAudienceScopeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={values.showOnDashboard}
                    onChange={(event) =>
                      handleFieldChange("showOnDashboard", event.target.checked)
                    }
                  />
                }
                label="Show as dashboard alert"
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Use targeting to broadcast by role or choose specific students and staff records when communication needs to be more precise.
              </Typography>
            </Grid>

            {(values.audience.scope === "roles" || values.audience.scope === "mixed") ? (
              <Grid item xs={12}>
                <Autocomplete
                  multiple
                  options={audienceRoleOptions}
                  value={roleValue}
                  isOptionEqualToValue={(option, value) => option.value === value.value}
                  onChange={(_event, selected) =>
                    handleNestedFieldChange(
                      "audience",
                      "roles",
                      selected.map((item) => item.value),
                    )
                  }
                  getOptionLabel={(option) => option.label}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Roles"
                      placeholder="Select roles"
                      helperText=" "
                    />
                  )}
                />
              </Grid>
            ) : null}

            {(values.audience.scope === "students" || values.audience.scope === "mixed") ? (
              <Grid item xs={12}>
                <Autocomplete
                  multiple
                  options={studentOptions}
                  value={selectedStudents}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  onInputChange={(_event, value) => setStudentSearch(value)}
                  onChange={(_event, selected) => {
                    handleNestedFieldChange(
                      "audience",
                      "studentIds",
                      selected.map((item) => item.id),
                    );
                    setValues((current) => ({
                      ...current,
                      audienceTargets: {
                        ...current.audienceTargets,
                        students: selected,
                      },
                    }));
                  }}
                  getOptionLabel={(option) =>
                    `${option.label}${option.admissionNumber ? ` (${option.admissionNumber})` : ""}`
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Students"
                      placeholder="Search students"
                      helperText=" "
                    />
                  )}
                />
              </Grid>
            ) : null}

            {(values.audience.scope === "staff" || values.audience.scope === "mixed") ? (
              <Grid item xs={12}>
                <Autocomplete
                  multiple
                  options={staffOptions}
                  value={selectedStaff}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  onInputChange={(_event, value) => setStaffSearch(value)}
                  onChange={(_event, selected) => {
                    handleNestedFieldChange(
                      "audience",
                      "staffIds",
                      selected.map((item) => item.id),
                    );
                    setValues((current) => ({
                      ...current,
                      audienceTargets: {
                        ...current.audienceTargets,
                        staff: selected,
                      },
                    }));
                  }}
                  getOptionLabel={(option) =>
                    `${option.label}${option.employeeCode ? ` (${option.employeeCode})` : ""}`
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Staff"
                      placeholder="Search staff"
                      helperText=" "
                    />
                  )}
                />
              </Grid>
            ) : null}
          </Grid>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Scheduling and channels</Typography>
          <Grid container spacing={1.5}>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                type="datetime-local"
                label="Publish At"
                value={values.publishAt}
                onChange={(event) => handleFieldChange("publishAt", event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                type="datetime-local"
                label="Expires At"
                value={values.expiresAt}
                onChange={(event) => handleFieldChange("expiresAt", event.target.value)}
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors.expiresAt)}
                helperText={errors.expiresAt}
              />
            </Grid>
          </Grid>

          <FormGroup row>
            <FormControlLabel
              control={
                <Checkbox
                  checked={values.channels.inApp}
                  onChange={(event) =>
                    handleNestedFieldChange("channels", "inApp", event.target.checked)
                  }
                />
              }
              label="In-app"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={values.channels.email}
                  onChange={(event) =>
                    handleNestedFieldChange("channels", "email", event.target.checked)
                  }
                />
              }
              label="Email"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={values.channels.sms}
                  onChange={(event) =>
                    handleNestedFieldChange("channels", "sms", event.target.checked)
                  }
                />
              }
              label="SMS"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={values.channels.whatsapp}
                  onChange={(event) =>
                    handleNestedFieldChange("channels", "whatsapp", event.target.checked)
                  }
                />
              }
              label="WhatsApp placeholder"
            />
          </FormGroup>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={1.25}
          justifyContent="space-between"
        >
          <Button variant="text" onClick={() => navigate(page.basePath)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={mutationStatus === "loading"}
            onClick={handleSubmit}
          >
            {mutationStatus === "loading"
              ? "Saving..."
              : isEditMode
                ? "Update Announcement"
                : "Create Announcement"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default AnnouncementFormPage;
