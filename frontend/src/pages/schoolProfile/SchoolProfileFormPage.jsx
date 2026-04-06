import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Button, Paper, Stack, Typography } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import SchoolProfileFormSections from "../../features/schoolProfile/components/SchoolProfileFormSections";
import {
  buildSchoolProfilePayload,
  initialSchoolProfileFormValues,
  mapSchoolProfileToFormValues,
  validateSchoolProfileForm,
} from "../../features/schoolProfile/schoolProfileHelpers";
import {
  clearSchoolProfileError,
  createSchoolProfileRecord,
  fetchSchoolProfile,
  updateSchoolProfileRecord,
} from "../../features/schoolProfile/schoolProfileSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const SchoolProfileFormPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [values, setValues] = useState(initialSchoolProfileFormValues);
  const [errors, setErrors] = useState({});
  const { profile, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.schoolProfile,
  );
  const isEditMode = page.mode === "edit";

  useEffect(() => {
    dispatch(clearSchoolProfileError());
    dispatch(fetchSchoolProfile());
  }, [dispatch]);

  useEffect(() => {
    if (isEditMode && profile) {
      setValues(mapSchoolProfileToFormValues(profile));
    }
  }, [isEditMode, profile]);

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

  const handleCancel = () => {
    navigate(page.basePath);
  };

  const handleSubmit = async () => {
    const nextErrors = validateSchoolProfileForm(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const payload = buildSchoolProfilePayload(values);

    try {
      if (isEditMode) {
        if (!profile?.id) {
          return;
        }

        await dispatch(
          updateSchoolProfileRecord({
            schoolProfileId: profile.id,
            payload,
          }),
        ).unwrap();
      } else {
        await dispatch(createSchoolProfileRecord(payload)).unwrap();
      }

      navigate(page.basePath, { replace: true });
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  if (detailStatus === "loading" && isEditMode && !profile) {
    return <FullScreenLoader message="Loading school profile..." />;
  }

  if (isEditMode && detailStatus === "succeeded" && !profile) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={page.title}
          subtitle={page.description}
          chipLabel="Profile missing"
        />
        <Paper sx={{ p: { xs: 3, md: 4 }, borderRadius: 5 }}>
          <Stack spacing={1.5} alignItems="flex-start">
            <Typography variant="h6">No school profile exists to edit</Typography>
            <Typography variant="body2" color="text.secondary">
              Create the school profile first, then return here to update it.
            </Typography>
            <Button variant="contained" onClick={() => navigate(`${page.basePath}/new`)}>
              Create school profile
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  if (!isEditMode && detailStatus === "succeeded" && profile) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={page.title}
          subtitle={page.description}
          chipLabel="Already configured"
        />
        <Paper sx={{ p: { xs: 3, md: 4 }, borderRadius: 5 }}>
          <Stack spacing={1.5} alignItems="flex-start">
            <Typography variant="h6">School profile already exists</Typography>
            <Typography variant="body2" color="text.secondary">
              This ERP already has an active school profile record. Open the profile
              to review details or use the edit screen to update it.
            </Typography>
            <Button variant="contained" onClick={() => navigate(page.basePath)}>
              View school profile
            </Button>
          </Stack>
        </Paper>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={isEditMode ? "Edit workflow" : "Setup workflow"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <SchoolProfileFormSections
        values={values}
        errors={errors}
        isSubmitting={mutationStatus === "loading"}
        isEditMode={isEditMode}
        onFieldChange={handleFieldChange}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
      />
    </Stack>
  );
};

export default SchoolProfileFormPage;
