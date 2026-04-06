import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DomainDisabledRoundedIcon from "@mui/icons-material/DomainDisabledRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import PublishedWithChangesRoundedIcon from "@mui/icons-material/PublishedWithChangesRounded";
import { Alert, Button, Chip, Paper, Stack, Typography } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import AppDialog from "../../components/dialogs/AppDialog";
import {
  canManageSchoolProfile,
} from "../../features/schoolProfile/schoolProfileAccess";
import SchoolProfileStatusChip from "../../features/schoolProfile/components/SchoolProfileStatusChip";
import SchoolProfileTabs from "../../features/schoolProfile/components/SchoolProfileTabs";
import {
  clearSchoolProfileError,
  deactivateSchoolProfileRecord,
  fetchSchoolProfile,
  updateSchoolProfileRecordStatus,
} from "../../features/schoolProfile/schoolProfileSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDate } from "../../utils/formatting";

const SchoolProfileDetailPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const { profile, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.schoolProfile,
  );
  const canManage = canManageSchoolProfile(user);

  useEffect(() => {
    dispatch(clearSchoolProfileError());
    dispatch(fetchSchoolProfile());
  }, [dispatch]);

  const academicYearLabel = useMemo(() => {
    if (!profile) {
      return "Academic year";
    }

    return `${formatDate(profile.academicYearStart)} - ${formatDate(
      profile.academicYearEnd,
    )}`;
  }, [profile]);

  if (detailStatus === "loading" && !profile) {
    return <FullScreenLoader message="Loading school profile..." />;
  }

  const handleDeactivate = async () => {
    if (!profile) {
      return;
    }

    try {
      await dispatch(deactivateSchoolProfileRecord(profile.id)).unwrap();
      setDeactivateOpen(false);
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  const handleReactivate = async () => {
    if (!profile) {
      return;
    }

    try {
      await dispatch(
        updateSchoolProfileRecordStatus({
          schoolProfileId: profile.id,
          payload: {
            status: "active",
          },
        }),
      ).unwrap();
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  if (!profile) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={page.title}
          subtitle={page.description}
          chipLabel={canManage ? "Configuration required" : "View only"}
        />

        {error ? <Alert severity="error">{error}</Alert> : null}

        <Paper sx={{ p: { xs: 3, md: 4 }, borderRadius: 5 }}>
          <Stack spacing={1.5} alignItems="flex-start">
            <Typography variant="h6">School profile has not been set up yet</Typography>
            <Typography variant="body2" color="text.secondary">
              Once created, this profile will centralize the school identity,
              contact details, registration references, and academic year window
              used across the ERP.
            </Typography>
            {canManage ? (
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                onClick={() => navigate(`${page.basePath}/new`)}
              >
                Create school profile
              </Button>
            ) : (
              <Typography variant="body2" color="text.secondary">
                This profile is not available yet. Please contact your school administrator.
              </Typography>
            )}
          </Stack>
        </Paper>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={profile.schoolName}
        subtitle={`${profile.city}, ${profile.state}, ${profile.country} | ${profile.schoolCode}`}
        chipLabel={canManage ? "School administration" : "School directory"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 5 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={`School code: ${profile.schoolCode}`} />
            <Chip label={academicYearLabel} variant="outlined" />
            <SchoolProfileStatusChip value={profile.status} />
          </Stack>

          {canManage ? (
            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
              <Button
                variant="outlined"
                startIcon={<EditRoundedIcon />}
                onClick={() => navigate(`${page.basePath}/edit`)}
              >
                Edit profile
              </Button>
              {profile.status === "inactive" ? (
                <Button
                  variant="outlined"
                  color="success"
                  startIcon={<PublishedWithChangesRoundedIcon />}
                  disabled={mutationStatus === "loading"}
                  onClick={handleReactivate}
                >
                  Reactivate
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<DomainDisabledRoundedIcon />}
                  disabled={mutationStatus === "loading"}
                  onClick={() => setDeactivateOpen(true)}
                >
                  Deactivate
                </Button>
              )}
            </Stack>
          ) : null}
        </Stack>
      </Paper>

      <SchoolProfileTabs schoolProfile={profile} />

      <AppDialog
        open={deactivateOpen}
        title="Deactivate school profile?"
        description="The record will remain available for audit and future reactivation, but it will be marked inactive."
        confirmText={mutationStatus === "loading" ? "Deactivating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleDeactivate}
      >
        <Typography variant="body2">
          {profile.schoolName} will no longer be marked as the active school profile.
        </Typography>
      </AppDialog>
    </Stack>
  );
};

export default SchoolProfileDetailPage;
