import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Paper, Stack } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import { getAcademicDefinition } from "../../constants/academics/academicsDefinitions";
import { canManageAcademicEntity } from "../../features/academics/academicsAccess";
import AcademicFormSections from "../../features/academics/components/AcademicFormSections";
import {
  buildAcademicPayload,
  createInitialAcademicFormValues,
  mapAcademicRecordToFormValues,
  updateNestedValue,
  validateAcademicForm,
} from "../../features/academics/academicsHelpers";
import {
  clearAcademicEntityError,
  clearSelectedAcademicRecord,
  createAcademicEntityRecord,
  fetchAcademicRecordById,
  selectAcademicBucket,
  updateAcademicEntityRecord,
} from "../../features/academics/academicsSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const AcademicRecordFormPage = ({ page }) => {
  const { entityKey, recordId } = useParams();
  const definition = getAcademicDefinition(entityKey);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const bucket = useAppSelector((state) =>
    selectAcademicBucket(state, entityKey ?? ""),
  );
  const { selectedRecord, detailStatus, mutationStatus, error } = bucket;
  const isEditMode = Boolean(recordId);
  const initialValues = useMemo(
    () =>
      definition ? createInitialAcademicFormValues(definition) : { status: "active" },
    [definition],
  );
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!definition) {
      return undefined;
    }

    dispatch(clearAcademicEntityError(entityKey));

    if (!isEditMode) {
      setValues(createInitialAcademicFormValues(definition));
      setErrors({});

      return () => {
        dispatch(clearSelectedAcademicRecord(entityKey));
      };
    }

    dispatch(
      fetchAcademicRecordById({
        entityKey,
        recordId,
      }),
    );

    return () => {
      dispatch(clearSelectedAcademicRecord(entityKey));
    };
  }, [definition, dispatch, entityKey, isEditMode, recordId]);

  useEffect(() => {
    if (definition && isEditMode && selectedRecord?.id === recordId) {
      setValues(mapAcademicRecordToFormValues(definition, selectedRecord));
    }
  }, [definition, isEditMode, recordId, selectedRecord]);

  if (!definition) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={page.title}
          subtitle={page.description}
          chipLabel="Unavailable"
        />
        <Alert severity="warning">
          The requested academics entity is not available.
        </Alert>
      </Stack>
    );
  }

  if (!canManageAcademicEntity(user, entityKey)) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={`Manage ${definition.pluralLabel}`}
          subtitle={definition.navDescription}
          chipLabel="Restricted"
        />
        <Alert severity="warning">
          You do not have access to modify this academics entity from the current workspace.
        </Alert>
      </Stack>
    );
  }

  if (
    isEditMode &&
    (detailStatus === "loading" ||
      (selectedRecord?.id !== recordId && detailStatus !== "failed"))
  ) {
    return (
      <FullScreenLoader
        message={`Loading ${definition.singularLabel.toLowerCase()} record...`}
      />
    );
  }

  const handleFieldChange = (path, value) => {
    setValues((current) => updateNestedValue(current, path, value));
    setErrors((current) => {
      const next = { ...current };
      delete next[path];
      return next;
    });
  };

  const handleCancel = () => {
    if (isEditMode) {
      navigate(`${page.basePath}/${entityKey}/${recordId}`);
      return;
    }

    navigate(`${page.basePath}/${entityKey}`);
  };

  const handleSubmit = async () => {
    const nextErrors = validateAcademicForm(definition, values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const payload = buildAcademicPayload(definition, values);

    try {
      const result = isEditMode
        ? await dispatch(
            updateAcademicEntityRecord({
              entityKey,
              recordId,
              payload,
            }),
          ).unwrap()
        : await dispatch(
            createAcademicEntityRecord({
              entityKey,
              payload,
            }),
          ).unwrap();

      navigate(`${page.basePath}/${entityKey}/${result.record.id}`, {
        replace: true,
      });
    } catch {
      // Slice exposes API error at page level.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={
          isEditMode
            ? `Edit ${definition.singularLabel}`
            : `Add ${definition.singularLabel}`
        }
        subtitle={definition.navDescription}
        chipLabel={isEditMode ? "Edit workflow" : "Create workflow"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <AcademicFormSections
        definition={definition}
        values={values}
        errors={errors}
        onChange={handleFieldChange}
      />

      <Paper sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={1.25}
          justifyContent="space-between"
        >
          <Button variant="text" onClick={handleCancel}>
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
                ? `Update ${definition.singularLabel}`
                : `Create ${definition.singularLabel}`}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default AcademicRecordFormPage;

