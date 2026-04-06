import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import KeyboardBackspaceRoundedIcon from "@mui/icons-material/KeyboardBackspaceRounded";
import PublishedWithChangesRoundedIcon from "@mui/icons-material/PublishedWithChangesRounded";
import RemoveCircleOutlineRoundedIcon from "@mui/icons-material/RemoveCircleOutlineRounded";
import { Alert, Button, Chip, Paper, Stack, Typography } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import AppDialog from "../../components/dialogs/AppDialog";
import { getMasterSetupDefinition } from "../../constants/masterSetup/masterSetupDefinitions";
import { canManageMasterSetup } from "../../features/masterSetup/masterSetupAccess";
import MasterRecordDetailSections from "../../features/masterSetup/components/MasterRecordDetailSections";
import MasterRecordStatusChip from "../../features/masterSetup/components/MasterRecordStatusChip";
import {
  buildMasterSummary,
} from "../../features/masterSetup/masterSetupHelpers";
import {
  clearMasterError,
  clearSelectedMasterRecord,
  deactivateMasterRecord,
  fetchMasterRecordById,
  selectMasterSetupBucket,
  updateMasterRecordStatus,
} from "../../features/masterSetup/masterSetupSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const MasterRecordDetailPage = ({ page }) => {
  const { masterKey, recordId } = useParams();
  const definition = getMasterSetupDefinition(masterKey);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const bucket = useAppSelector((state) =>
    selectMasterSetupBucket(state, masterKey ?? ""),
  );
  const { selectedRecord, detailStatus, mutationStatus, error } = bucket;
  const record = selectedRecord?.id === recordId ? selectedRecord : null;

  useEffect(() => {
    if (!definition) {
      return undefined;
    }

    dispatch(clearMasterError(masterKey));
    dispatch(
      fetchMasterRecordById({
        masterKey,
        recordId,
      }),
    );

    return () => {
      dispatch(clearSelectedMasterRecord(masterKey));
    };
  }, [definition, dispatch, masterKey, recordId]);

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

  if (detailStatus === "loading" && !record) {
    return (
      <FullScreenLoader
        message={`Loading ${definition.singularLabel.toLowerCase()} details...`}
      />
    );
  }

  if (!record) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={definition.title}
          subtitle={definition.detailDescription}
          chipLabel="Unavailable"
        />
        <Alert severity="warning">
          The requested {definition.singularLabel.toLowerCase()} record could not be loaded.
        </Alert>
      </Stack>
    );
  }

  const canManage = canManageMasterSetup(user);

  const handleDeactivate = async () => {
    try {
      await dispatch(
        deactivateMasterRecord({
          masterKey,
          recordId,
        }),
      ).unwrap();
      setDeactivateOpen(false);
    } catch {
      // The slice exposes the API error on the page.
    }
  };

  const handleReactivate = async () => {
    try {
      await dispatch(
        updateMasterRecordStatus({
          masterKey,
          recordId,
          payload: {
            status: "active",
          },
        }),
      ).unwrap();
    } catch {
      // The slice exposes the API error on the page.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={record.name}
        subtitle={definition.detailDescription}
        chipLabel={definition.singularLabel}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={record.code || "No code"} variant="outlined" />
            {record.shortName ? <Chip label={record.shortName} variant="outlined" /> : null}
            <MasterRecordStatusChip value={record.status} />
          </Stack>

          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
            <Button
              variant="text"
              startIcon={<KeyboardBackspaceRoundedIcon />}
              onClick={() => navigate(`${page.basePath}/${masterKey}`)}
            >
              Back to list
            </Button>
            {canManage ? (
              <Button
                variant="outlined"
                startIcon={<EditRoundedIcon />}
                onClick={() =>
                  navigate(`${page.basePath}/${masterKey}/${record.id}/edit`)
                }
              >
                Edit
              </Button>
            ) : null}
            {canManage && record.status === "inactive" ? (
              <Button
                variant="outlined"
                color="success"
                startIcon={<PublishedWithChangesRoundedIcon />}
                disabled={mutationStatus === "loading"}
                onClick={handleReactivate}
              >
                Reactivate
              </Button>
            ) : null}
            {canManage && record.status !== "inactive" ? (
              <Button
                variant="contained"
                color="error"
                startIcon={<RemoveCircleOutlineRoundedIcon />}
                disabled={mutationStatus === "loading"}
                onClick={() => setDeactivateOpen(true)}
              >
                Deactivate
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={0.75}>
          <Typography variant="h6">Configuration summary</Typography>
          <Typography variant="body2" color="text.secondary">
            {buildMasterSummary(definition, record)}
          </Typography>
        </Stack>
      </Paper>

      <MasterRecordDetailSections definition={definition} record={record} />

      <AppDialog
        open={deactivateOpen}
        title={`Deactivate ${definition.singularLabel.toLowerCase()}?`}
        description="This record will remain available for history and reporting, but it will no longer be treated as active."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleDeactivate}
      >
        <Typography variant="body2">
          {record.name} will be marked inactive.
        </Typography>
      </AppDialog>
    </Stack>
  );
};

export default MasterRecordDetailPage;
