import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Stack } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import StudentFormWizard from "../../features/students/components/StudentFormWizard";
import {
  buildStudentPayload,
  createDocumentEntry,
  initialStudentFormValues,
  mapStudentToFormValues,
  updateNestedValue,
  validateStudentForm,
} from "../../features/students/studentHelpers";
import {
  clearSelectedStudent,
  clearStudentError,
  createStudentRecord,
  fetchStudentById,
  updateStudentRecord,
} from "../../features/students/studentsSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const StudentFormPage = ({ page }) => {
  const { studentId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [values, setValues] = useState(initialStudentFormValues);
  const [errors, setErrors] = useState({});
  const [activeStep, setActiveStep] = useState(0);
  const { selectedStudent, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.students,
  );
  const isEditMode = Boolean(studentId);
  const isInitialEditLoad =
    isEditMode &&
    (detailStatus === "loading" ||
      (selectedStudent?.id !== studentId && detailStatus !== "failed"));

  useEffect(() => {
    dispatch(clearStudentError());

    if (!isEditMode) {
      setValues(initialStudentFormValues);
      setErrors({});
      setActiveStep(0);

      return () => {
        dispatch(clearSelectedStudent());
      };
    }

    if (studentId) {
      dispatch(fetchStudentById(studentId));
    }

    return () => {
      dispatch(clearSelectedStudent());
    };
  }, [dispatch, isEditMode, studentId]);

  useEffect(() => {
    if (isEditMode && selectedStudent?.id === studentId) {
      setValues(mapStudentToFormValues(selectedStudent));
    }
  }, [isEditMode, selectedStudent, studentId]);

  if (isInitialEditLoad && !selectedStudent) {
    return <FullScreenLoader message="Loading student record..." />;
  }

  const handleFieldChange = (path, value) => {
    setValues((current) => updateNestedValue(current, path, value));
    setErrors((current) => {
      const next = { ...current };
      delete next[path];
      return next;
    });
  };

  const handleDocumentChange = (index, field, value) => {
    setValues((current) => {
      const next = structuredClone(current);
      next.documents[index] = {
        ...next.documents[index],
        [field]: value,
      };
      return next;
    });
  };

  const handleAddDocument = () => {
    setValues((current) => ({
      ...current,
      documents: [...current.documents, createDocumentEntry()],
    }));
  };

  const handleRemoveDocument = (index) => {
    setValues((current) => ({
      ...current,
      documents: current.documents.filter(
        (_document, currentIndex) => currentIndex !== index,
      ),
    }));
  };

  const handleNext = () => {
    const nextErrors = validateStudentForm(values, activeStep);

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
      navigate(`${page.basePath}/${studentId}`);
      return;
    }

    navigate(page.basePath);
  };

  const handleSubmit = async () => {
    const nextErrors = validateStudentForm(values, "all");

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const payload = buildStudentPayload(values);

    try {
      const savedStudent = isEditMode
        ? await dispatch(
            updateStudentRecord({
              studentId,
              payload,
            }),
          ).unwrap()
        : await dispatch(createStudentRecord(payload)).unwrap();

      navigate(`${page.basePath}/${savedStudent.id}`, { replace: true });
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
        chipLabel={isEditMode ? "Edit workflow" : "Admission workflow"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <StudentFormWizard
        values={values}
        errors={errors}
        activeStep={activeStep}
        isSubmitting={mutationStatus === "loading"}
        isEditMode={isEditMode}
        onFieldChange={handleFieldChange}
        onDocumentChange={handleDocumentChange}
        onAddDocument={handleAddDocument}
        onRemoveDocument={handleRemoveDocument}
        onNext={handleNext}
        onBack={handleBack}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
      />
    </Stack>
  );
};

export default StudentFormPage;
