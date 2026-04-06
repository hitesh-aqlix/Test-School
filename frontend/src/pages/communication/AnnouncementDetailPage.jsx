import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import MetricCard from "../../components/common/MetricCard";
import PageHero from "../../components/common/PageHero";
import {
  canCreateCommunication,
  canManageCommunication,
} from "../../features/communication/communicationAccess";
import CommunicationPriorityChip from "../../features/communication/components/CommunicationPriorityChip";
import CommunicationStatusChip from "../../features/communication/components/CommunicationStatusChip";
import {
  clearSelectedAnnouncement,
  fetchAnnouncementById,
} from "../../features/communication/communicationSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDateTime } from "../../utils/formatting";

const AudienceList = ({ title, items = [], emptyLabel }) => (
  <Stack spacing={1.1}>
    <Typography variant="subtitle2">{title}</Typography>
    {items.length > 0 ? (
      <Stack spacing={1}>
        {items.map((item) => (
          <Box
            key={item.id}
            sx={{
              px: 1.5,
              py: 1.25,
              borderRadius: 3,
              border: "1px solid rgba(14, 32, 88, 0.08)",
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              {item.label}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {item.admissionNumber
                ? `${item.admissionNumber} • ${item.className} (${item.section})`
                : `${item.employeeCode} • ${item.department} • ${item.designation}`}
            </Typography>
          </Box>
        ))}
      </Stack>
    ) : (
      <Typography variant="body2" color="text.secondary">
        {emptyLabel}
      </Typography>
    )}
  </Stack>
);

const AnnouncementDetailPage = ({ page }) => {
  const { announcementId } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { selectedRecord, detailStatus, error } = useAppSelector(
    (state) => state.communication.announcements,
  );
  const canEdit =
    canManageCommunication(user) ||
    (canCreateCommunication(user) && selectedRecord?.createdBy === user?.id);

  useEffect(() => {
    dispatch(fetchAnnouncementById(announcementId));

    return () => {
      dispatch(clearSelectedAnnouncement());
    };
  }, [announcementId, dispatch]);

  if (
    detailStatus === "loading" &&
    (!selectedRecord || selectedRecord.id !== announcementId)
  ) {
    return <FullScreenLoader message="Loading announcement..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={selectedRecord?.title ?? page.title}
        subtitle={selectedRecord?.summary ?? page.description}
        chipLabel={selectedRecord?.audienceSummary ?? "Announcement detail"}
      />

      <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
        <Button variant="outlined" onClick={() => navigate(page.basePath)}>
          Back
        </Button>
        {canEdit ? (
          <Button
            variant="contained"
            onClick={() => navigate(`${page.basePath}/${announcementId}/edit`)}
          >
            Edit Announcement
          </Button>
        ) : null}
      </Stack>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <MetricCard
            title="Delivered"
            value={selectedRecord?.deliverySummary?.total ?? 0}
            context="Notifications generated from this announcement."
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <MetricCard
            title="Read"
            value={selectedRecord?.deliverySummary?.readCount ?? 0}
            context="Recipients who have already opened the announcement."
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <MetricCard
            title="Unread"
            value={selectedRecord?.deliverySummary?.unreadCount ?? 0}
            context="Recipients still waiting to review this communication."
          />
        </Grid>
      </Grid>

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.25}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <Typography variant="h6">Announcement summary</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <CommunicationStatusChip value={selectedRecord?.status} />
              <CommunicationPriorityChip value={selectedRecord?.priority} />
            </Stack>
          </Stack>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Typography variant="caption" color="text.secondary">
                Category
              </Typography>
              <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
                {selectedRecord?.category ?? "announcement"}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="caption" color="text.secondary">
                Publish Date
              </Typography>
              <Typography variant="body2">
                {formatDateTime(selectedRecord?.publishAt || selectedRecord?.publishedAt)}
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="caption" color="text.secondary">
                Expiry Date
              </Typography>
              <Typography variant="body2">
                {formatDateTime(selectedRecord?.expiresAt, "No expiry")}
              </Typography>
            </Grid>
          </Grid>
          <Divider />
          <Stack spacing={1}>
            <Typography variant="subtitle2">Message</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>
              {selectedRecord?.content ?? "No content available."}
            </Typography>
          </Stack>
        </Stack>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4, height: "100%" }}>
            <Stack spacing={2}>
              <Typography variant="h6">Audience targeting</Typography>
              <Typography variant="body2" color="text.secondary">
                Scope: {selectedRecord?.audience?.scope ?? "all"} | {selectedRecord?.audienceSummary}
              </Typography>
              <AudienceList
                title="Selected students"
                items={selectedRecord?.audienceTargets?.students ?? []}
                emptyLabel="No student-specific recipients were selected."
              />
              <AudienceList
                title="Selected staff"
                items={selectedRecord?.audienceTargets?.staff ?? []}
                emptyLabel="No staff-specific recipients were selected."
              />
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4, height: "100%" }}>
            <Stack spacing={2}>
              <Typography variant="h6">Channel configuration</Typography>
              <Typography variant="body2" color="text.secondary">
                Messaging integrations can expand later, but the current record is ready for in-app delivery and future channel mapping.
              </Typography>
              <Stack spacing={1.1}>
                <Typography variant="body2">
                  In-app: {selectedRecord?.channels?.inApp ? "Enabled" : "Disabled"}
                </Typography>
                <Typography variant="body2">
                  Email: {selectedRecord?.channels?.email ? "Enabled" : "Disabled"}
                </Typography>
                <Typography variant="body2">
                  SMS: {selectedRecord?.channels?.sms ? "Enabled" : "Disabled"}
                </Typography>
                <Typography variant="body2">
                  WhatsApp placeholder: {selectedRecord?.channels?.whatsapp ? "Enabled" : "Disabled"}
                </Typography>
                <Typography variant="body2">
                  Dashboard alert: {selectedRecord?.showOnDashboard ? "Visible" : "Hidden"}
                </Typography>
              </Stack>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default AnnouncementDetailPage;
