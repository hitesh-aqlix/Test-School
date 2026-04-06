import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import KeyboardBackspaceRoundedIcon from "@mui/icons-material/KeyboardBackspaceRounded";
import PublishedWithChangesRoundedIcon from "@mui/icons-material/PublishedWithChangesRounded";
import RemoveCircleOutlineRoundedIcon from "@mui/icons-material/RemoveCircleOutlineRounded";
import {
  Alert,
  Button,
  Chip,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import AppDialog from "../../components/dialogs/AppDialog";
import { getAcademicDefinition } from "../../constants/academics/academicsDefinitions";
import {
  canManageAcademicEntity,
  canViewAcademicEntity,
} from "../../features/academics/academicsAccess";
import AcademicDetailSections from "../../features/academics/components/AcademicDetailSections";
import AcademicStatusChip from "../../features/academics/components/AcademicStatusChip";
import {
  buildAcademicSummary,
  formatAcademicAuditTimestamp,
} from "../../features/academics/academicsHelpers";
import {
  clearAcademicEntityError,
  clearSelectedAcademicRecord,
  deactivateAcademicEntityRecord,
  fetchAcademicRecordById,
  selectAcademicBucket,
  updateAcademicEntityRecordStatus,
} from "../../features/academics/academicsSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const AcademicRecordDetailPage = ({ page }) => {
  const { entityKey, recordId } = useParams();
  const definition = getAcademicDefinition(entityKey);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const bucket = useAppSelector((state) =>
    selectAcademicBucket(state, entityKey ?? ""),
  );
  const { selectedRecord, detailStatus, mutationStatus, error } = bucket;
  const record = selectedRecord?.id === recordId ? selectedRecord : null;
  const canManage = canManageAcademicEntity(user, entityKey);

  useEffect(() => {
    if (!definition) {
      return undefined;
    }

    dispatch(clearAcademicEntityError(entityKey));
    dispatch(
      fetchAcademicRecordById({
        entityKey,
        recordId,
      }),
    );

    return () => {
      dispatch(clearSelectedAcademicRecord(entityKey));
    };
  }, [definition, dispatch, entityKey, recordId]);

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

  if (!canViewAcademicEntity(user, entityKey)) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={definition.title}
          subtitle={definition.detailDescription}
          chipLabel="Restricted"
        />
        <Alert severity="warning">
          You do not have access to view this academics record.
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
          The requested academics record could not be loaded.
        </Alert>
      </Stack>
    );
  }

  const handleDeactivate = async () => {
    try {
      await dispatch(
        deactivateAcademicEntityRecord({
          entityKey,
          recordId,
        }),
      ).unwrap();
      setDeactivateOpen(false);
    } catch {
      // Slice exposes the API error.
    }
  };

  const handleReactivate = async () => {
    try {
      await dispatch(
        updateAcademicEntityRecordStatus({
          entityKey,
          recordId,
          payload: {
            status: "active",
          },
        }),
      ).unwrap();
    } catch {
      // Slice exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={record.title}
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
            <Chip label={definition.singularLabel} variant="outlined" />
            <AcademicStatusChip value={record.status} />
          </Stack>

          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
            <Button
              variant="text"
              startIcon={<KeyboardBackspaceRoundedIcon />}
              onClick={() => navigate(`${page.basePath}/${entityKey}`)}
            >
              Back to list
            </Button>
            {canManage ? (
              <Button
                variant="outlined"
                startIcon={<EditRoundedIcon />}
                onClick={() =>
                  navigate(`${page.basePath}/${entityKey}/${record.id}/edit`)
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
            {buildAcademicSummary(definition, record)}
          </Typography>
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        <Tabs value={activeTab} onChange={(_event, value) => setActiveTab(value)}>
          <Tab label="Overview" />
          <Tab label="Audit" />
        </Tabs>
      </Paper>

      {activeTab === 0 ? (
        <AcademicDetailSections definition={definition} record={record} />
      ) : (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={1.5}>
            <Typography variant="h6">Audit Trail</Typography>
            <Typography variant="body2" color="text.secondary">
              Created: {formatAcademicAuditTimestamp(record.createdAt)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Updated: {formatAcademicAuditTimestamp(record.updatedAt)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Deactivated: {formatAcademicAuditTimestamp(record.deactivatedAt)}
            </Typography>
          </Stack>
        </Paper>
      )}

      <AppDialog
        open={deactivateOpen}
        title={`Deactivate ${definition.singularLabel.toLowerCase()}?`}
        description="This record remains available for history and reporting, but it will no longer be treated as active."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleDeactivate}
      >
        <Typography variant="body2">
          {record.title} will be marked inactive.
        </Typography>
      </AppDialog>
    </Stack>
  );
};

export default AcademicRecordDetailPage;

