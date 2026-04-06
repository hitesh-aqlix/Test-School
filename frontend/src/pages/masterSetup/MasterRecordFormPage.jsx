import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Paper, Stack } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import { getMasterSetupDefinition } from "../../constants/masterSetup/masterSetupDefinitions";
import MasterSetupFormSections from "../../features/masterSetup/components/MasterSetupFormSections";
import {
  buildMasterPayload,
  createInitialMasterFormValues,
  mapMasterRecordToFormValues,
  updateNestedValue,
  validateMasterForm,
} from "../../features/masterSetup/masterSetupHelpers";
import {
  clearMasterError,
  clearSelectedMasterRecord,
  createMasterRecord,
  fetchMasterRecordById,
  selectMasterSetupBucket,
  updateMasterRecord,
} from "../../features/masterSetup/masterSetupSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const MasterRecordFormPage = ({ page }) => {
  const { masterKey, recordId } = useParams();
  const definition = getMasterSetupDefinition(masterKey);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const bucket = useAppSelector((state) =>
    selectMasterSetupBucket(state, masterKey ?? ""),
  );
  const { selectedRecord, detailStatus, mutationStatus, error } = bucket;
  const isEditMode = Boolean(recordId);
  const initialValues = useMemo(
    () =>
      definition ? createInitialMasterFormValues(definition) : createInitialMasterFormValues({
        sections: [],
      }),
    [definition],
  );
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!definition) {
      return undefined;
    }

    dispatch(clearMasterError(masterKey));

    if (!isEditMode) {
      setValues(createInitialMasterFormValues(definition));
      setErrors({});

      return () => {
        dispatch(clearSelectedMasterRecord(masterKey));
      };
    }

    dispatch(
      fetchMasterRecordById({
        masterKey,
        recordId,
      }),
    );

    return () => {
      dispatch(clearSelectedMasterRecord(masterKey));
    };
  }, [definition, dispatch, isEditMode, masterKey, recordId]);

  useEffect(() => {
    if (definition && isEditMode && selectedRecord?.id === recordId) {
      setValues(mapMasterRecordToFormValues(definition, selectedRecord));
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
          The requested master setup type is not available.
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
      navigate(`${page.basePath}/${masterKey}/${recordId}`);
      return;
    }

    navigate(`${page.basePath}/${masterKey}`);
  };

  const handleSubmit = async () => {
    const nextErrors = validateMasterForm(definition, values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const payload = buildMasterPayload(definition, values);

    try {
      const result = isEditMode
        ? await dispatch(
            updateMasterRecord({
              masterKey,
              recordId,
              payload,
            }),
          ).unwrap()
        : await dispatch(
            createMasterRecord({
              masterKey,
              payload,
            }),
          ).unwrap();

      navigate(`${page.basePath}/${masterKey}/${result.record.id}`, {
        replace: true,
      });
    } catch {
      // The slice exposes the API error on the page.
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

      <MasterSetupFormSections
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

export default MasterRecordFormPage;
