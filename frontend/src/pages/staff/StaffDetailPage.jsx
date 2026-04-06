import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import KeyboardBackspaceRoundedIcon from "@mui/icons-material/KeyboardBackspaceRounded";
import PersonOffRoundedIcon from "@mui/icons-material/PersonOffRounded";
import PublishedWithChangesRoundedIcon from "@mui/icons-material/PublishedWithChangesRounded";
import { Alert, Button, Chip, Paper, Stack, Typography } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import AppDialog from "../../components/dialogs/AppDialog";
import {
  canManageStaff,
  canViewOwnStaffProfile,
} from "../../features/staff/staffAccess";
import StaffProfileTabs from "../../features/staff/components/StaffProfileTabs";
import StaffStatusChip from "../../features/staff/components/StaffStatusChip";
import {
  clearSelectedStaff,
  clearStaffError,
  deactivateStaffRecord,
  fetchMyStaffProfile,
  fetchStaffById,
  updateStaffRecordStatus,
} from "../../features/staff/staffSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatFullName, titleCase } from "../../utils/formatting";

const StaffDetailPage = ({ page }) => {
  const { staffId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const {
    selectedStaff,
    selfProfile,
    detailStatus,
    mutationStatus,
    error,
  } = useAppSelector((state) => state.staff);
  const isSelfView = Boolean(page?.selfProfile);
  const viewedStaff = isSelfView
    ? selfProfile
    : selectedStaff?.id === staffId
      ? selectedStaff
      : null;

  useEffect(() => {
    dispatch(clearStaffError());

    if (isSelfView) {
      dispatch(fetchMyStaffProfile());
      return undefined;
    }

    if (staffId) {
      dispatch(fetchStaffById(staffId));
    }

    return () => {
      dispatch(clearSelectedStaff());
    };
  }, [dispatch, isSelfView, staffId]);

  if (detailStatus === "loading" && !viewedStaff) {
    return <FullScreenLoader message="Loading staff profile..." />;
  }

  if (!viewedStaff) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={page.title}
          subtitle={page.description}
          chipLabel={isSelfView ? "Staff workspace" : "Staff management"}
        />
        <Alert severity="warning">
          The requested staff record could not be loaded.
        </Alert>
      </Stack>
    );
  }

  const fullName = formatFullName(
    viewedStaff.basicProfile?.firstName,
    viewedStaff.basicProfile?.middleName,
    viewedStaff.basicProfile?.lastName,
  );
  const subheadline = isSelfView
    ? "Review your staff profile, employment assignment, qualification history, and administrative record."
    : `Employee code ${viewedStaff.employmentInfo?.employeeCode} | ${viewedStaff.employmentInfo?.designation}`;

  const handleDeactivate = async () => {
    try {
      await dispatch(deactivateStaffRecord(viewedStaff.id)).unwrap();
      setDeactivateOpen(false);
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  const handleReactivate = async () => {
    try {
      await dispatch(
        updateStaffRecordStatus({
          staffId: viewedStaff.id,
          payload: {
            status: "active",
          },
        }),
      ).unwrap();
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={fullName}
        subtitle={subheadline}
        chipLabel={
          isSelfView && canViewOwnStaffProfile(user)
            ? "My staff profile"
            : `${titleCase(user.role)} access`
        }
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
            <Chip label={viewedStaff.employmentInfo?.department || "No department"} />
            <Chip
              label={viewedStaff.employmentInfo?.employeeCode || "No employee code"}
              variant="outlined"
            />
            <StaffStatusChip value={viewedStaff.status} />
          </Stack>

          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
            {!isSelfView ? (
              <Button
                variant="text"
                startIcon={<KeyboardBackspaceRoundedIcon />}
                onClick={() => navigate(page.basePath)}
              >
                Back to list
              </Button>
            ) : null}
            {!isSelfView && canManageStaff(user) ? (
              <Button
                variant="outlined"
                startIcon={<EditRoundedIcon />}
                onClick={() => navigate(`${page.basePath}/${viewedStaff.id}/edit`)}
              >
                Edit profile
              </Button>
            ) : null}
            {!isSelfView &&
            canManageStaff(user) &&
            viewedStaff.status === "inactive" ? (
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
            {!isSelfView &&
            canManageStaff(user) &&
            viewedStaff.status !== "inactive" ? (
              <Button
                variant="contained"
                color="error"
                startIcon={<PersonOffRoundedIcon />}
                disabled={mutationStatus === "loading"}
                onClick={() => setDeactivateOpen(true)}
              >
                Deactivate
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Paper>

      <StaffProfileTabs staff={viewedStaff} />

      <AppDialog
        open={deactivateOpen}
        title="Deactivate staff record?"
        description="This will mark the staff member as inactive while preserving qualification, bank metadata, and audit history."
        confirmText={mutationStatus === "loading" ? "Deactivating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleDeactivate}
      >
        <Typography variant="body2">
          {fullName} will no longer appear as an active staff member.
        </Typography>
      </AppDialog>
    </Stack>
  );
};

export default StaffDetailPage;
