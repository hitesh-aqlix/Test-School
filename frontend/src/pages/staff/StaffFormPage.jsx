import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Stack } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import StaffFormWizard from "../../features/staff/components/StaffFormWizard";
import {
  buildStaffPayload,
  createQualificationEntry,
  initialStaffFormValues,
  mapStaffToFormValues,
  updateNestedValue,
  validateStaffForm,
} from "../../features/staff/staffHelpers";
import {
  clearSelectedStaff,
  clearStaffError,
  createStaffRecord,
  fetchStaffById,
  updateStaffRecord,
} from "../../features/staff/staffSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const StaffFormPage = ({ page }) => {
  const { staffId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [values, setValues] = useState(initialStaffFormValues);
  const [errors, setErrors] = useState({});
  const [activeStep, setActiveStep] = useState(0);
  const { selectedStaff, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.staff,
  );
  const isEditMode = Boolean(staffId);
  const isInitialEditLoad =
    isEditMode &&
    (detailStatus === "loading" ||
      (selectedStaff?.id !== staffId && detailStatus !== "failed"));

  useEffect(() => {
    dispatch(clearStaffError());

    if (!isEditMode) {
      setValues(initialStaffFormValues);
      setErrors({});
      setActiveStep(0);

      return () => {
        dispatch(clearSelectedStaff());
      };
    }

    if (staffId) {
      dispatch(fetchStaffById(staffId));
    }

    return () => {
      dispatch(clearSelectedStaff());
    };
  }, [dispatch, isEditMode, staffId]);

  useEffect(() => {
    if (isEditMode && selectedStaff?.id === staffId) {
      setValues(mapStaffToFormValues(selectedStaff));
    }
  }, [isEditMode, selectedStaff, staffId]);

  if (isInitialEditLoad && !selectedStaff) {
    return <FullScreenLoader message="Loading staff record..." />;
  }

  const handleFieldChange = (path, value) => {
    setValues((current) => updateNestedValue(current, path, value));
    setErrors((current) => {
      const next = { ...current };
      delete next[path];
      return next;
    });
  };

  const handleQualificationChange = (index, field, value) => {
    setValues((current) => {
      const next = structuredClone(current);
      next.qualifications[index] = {
        ...next.qualifications[index],
        [field]: value,
      };
      return next;
    });
  };

  const handleAddQualification = () => {
    setValues((current) => ({
      ...current,
      qualifications: [...current.qualifications, createQualificationEntry()],
    }));
  };

  const handleRemoveQualification = (index) => {
    setValues((current) => ({
      ...current,
      qualifications: current.qualifications.filter(
        (_qualification, currentIndex) => currentIndex !== index,
      ),
    }));
  };

  const handleNext = () => {
    const nextErrors = validateStaffForm(values, activeStep);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setActiveStep((current) => current + 1);
  };

  const handleBack = () => {
    setActiveStep((current) => Math.max(current - 1, 0));
  };

  const handleCancel = () => {
    if (isEditMode) {
      navigate(`${page.basePath}/${staffId}`);
      return;
    }

    navigate(page.basePath);
  };

  const handleSubmit = async () => {
    const nextErrors = validateStaffForm(values, "all");

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const payload = buildStaffPayload(values);

    try {
      const savedStaff = isEditMode
        ? await dispatch(
            updateStaffRecord({
              staffId,
              payload,
            }),
          ).unwrap()
        : await dispatch(createStaffRecord(payload)).unwrap();

      navigate(`${page.basePath}/${savedStaff.id}`, { replace: true });
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={isEditMode ? "Edit workflow" : "Onboarding workflow"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <StaffFormWizard
        values={values}
        errors={errors}
        activeStep={activeStep}
        isSubmitting={mutationStatus === "loading"}
        isEditMode={isEditMode}
        onFieldChange={handleFieldChange}
        onQualificationChange={handleQualificationChange}
        onAddQualification={handleAddQualification}
        onRemoveQualification={handleRemoveQualification}
        onNext={handleNext}
        onBack={handleBack}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
      />
    </Stack>
  );
};

export default StaffFormPage;
