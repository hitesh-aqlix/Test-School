import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import CampaignRoundedIcon from "@mui/icons-material/CampaignRounded";
import NotificationsActiveRoundedIcon from "@mui/icons-material/NotificationsActiveRounded";
import {
  Alert,
  Box,
  Button,
  Grid,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import MetricCard from "../../components/common/MetricCard";
import PageHero from "../../components/common/PageHero";
import AppDialog from "../../components/dialogs/AppDialog";
import FormTextField from "../../components/forms/FormTextField";
import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import {
  communicationCategoryOptions,
  communicationPriorityOptions,
  communicationStatusOptions,
  defaultAnnouncementFilters,
} from "../../constants/communication/communicationConstants";
import CommunicationPriorityChip from "../../features/communication/components/CommunicationPriorityChip";
import CommunicationStatusChip from "../../features/communication/components/CommunicationStatusChip";
import {
  canCreateCommunication,
  canManageCommunication,
} from "../../features/communication/communicationAccess";
import {
  deactivateAnnouncementRecord,
  fetchAnnouncements,
  fetchCommunicationSummary,
  markNotificationAsRead,
  setAnnouncementFilters,
  setAnnouncementPage,
  setAnnouncementPageSize,
  updateAnnouncementRecordStatus,
} from "../../features/communication/communicationSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDateTime } from "../../utils/formatting";

const CommunicationCenterPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultAnnouncementFilters.search);
  const [pendingAction, setPendingAction] = useState(null);
  const summary = useAppSelector((state) => state.communication.summary);
  const bucket = useAppSelector((state) => state.communication.announcements);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const canCreate = canCreateCommunication(user);
  const canManage = canManageCommunication(user);

  useEffect(() => {
    dispatch(fetchCommunicationSummary());
  }, [dispatch]);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setAnnouncementFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchAnnouncements());
  }, [
    dispatch,
    filters.search,
    filters.status,
    filters.category,
    filters.priority,
    filters.scope,
    pagination.page,
    pagination.limit,
  ]);

  useEffect(() => {
    if (mutationStatus === "succeeded") {
      dispatch(fetchCommunicationSummary());
    }
  }, [dispatch, mutationStatus]);

  const columns = useMemo(
    () => [
      {
        key: "title",
        label: "Announcement",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.summary || "No summary provided."}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "audienceSummary",
        label: "Audience",
      },
      {
        key: "category",
        label: "Category",
        render: (value, row) => (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
              {value}
            </Typography>
            <CommunicationPriorityChip value={row.priority} />
          </Stack>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <CommunicationStatusChip value={value} />,
      },
      {
        key: "publishedAt",
        label: "Published",
        render: (value) => formatDateTime(value, "Pending"),
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const isAuthor = row.createdBy === user?.id;
          const canEdit = canManage || (canCreate && isAuthor);
          const actions = [
            {
              label: "View detail",
              onClick: () => navigate(`${page.basePath}/${row.id}`),
            },
          ];

          if (canEdit) {
            actions.push({
              label: "Edit announcement",
              onClick: () => navigate(`${page.basePath}/${row.id}/edit`),
            });
            actions.push({
              label: row.status === "published" ? "Move to draft" : "Publish",
              onClick: () =>
                dispatch(
                  updateAnnouncementRecordStatus({
                    announcementId: row.id,
                    payload: {
                      status: row.status === "published" ? "draft" : "published",
                    },
                  }),
                ),
            });
            actions.push({
              label: "Archive announcement",
              color: "error",
              onClick: () => setPendingAction(row),
            });
          }

          return <RowActionMenu actions={actions} />;
        },
      },
    ],
    [canCreate, canManage, dispatch, navigate, page.basePath, user?.id],
  );

  const handleReset = () => {
    setSearchValue(defaultAnnouncementFilters.search);
    dispatch(setAnnouncementFilters(defaultAnnouncementFilters));
  };

  const handleArchive = async () => {
    if (!pendingAction) {
      return;
    }

    try {
      await dispatch(deactivateAnnouncementRecord(pendingAction.id)).unwrap();
      setPendingAction(null);
    } catch {
      // Slice exposes API errors.
    }
  };

  if (summary.status === "loading" && !summary.data && listStatus === "idle") {
    return <FullScreenLoader message="Loading communication center..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle="Manage announcements, monitor notification reach, and keep role-aware alerts visible across the ERP."
        chipLabel={`${summary.data?.unreadCount ?? 0} unread`}
      />

      {summary.error ? <Alert severity="error">{summary.error}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={3}>
        {(summary.data?.metrics ?? []).map((metric) => (
          <Grid item xs={12} md={6} xl={3} key={metric.title}>
            <MetricCard
              title={metric.title}
              value={metric.value}
              context={metric.context}
            />
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", lg: "center" }}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">Announcement register</Typography>
              <Typography variant="body2" color="text.secondary">
                Search published or draft announcements, review audience reach, and open the detail view for full context.
              </Typography>
            </Stack>
            {canCreate ? (
              <Button
                variant="contained"
                startIcon={<CampaignRoundedIcon />}
                onClick={() => navigate(`${page.basePath}/new`)}
              >
                New Announcement
              </Button>
            ) : null}
          </Stack>

          <Grid container spacing={1.5}>
            <Grid item xs={12} md={4}>
              <FormTextField
                label="Search"
                placeholder="Search title, summary, or content"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
              />
            </Grid>
            <Grid item xs={12} md={2}>
              <FormTextField
                select
                label="Status"
                value={filters.status}
                onChange={(event) =>
                  dispatch(setAnnouncementFilters({ status: event.target.value }))
                }
              >
                {communicationStatusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormTextField
                select
                label="Category"
                value={filters.category}
                onChange={(event) =>
                  dispatch(setAnnouncementFilters({ category: event.target.value }))
                }
              >
                {communicationCategoryOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormTextField
                select
                label="Priority"
                value={filters.priority}
                onChange={(event) =>
                  dispatch(setAnnouncementFilters({ priority: event.target.value }))
                }
              >
                {communicationPriorityOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12} md={2}>
              <Stack direction="row" spacing={1.25} sx={{ pt: { md: 3.75 } }}>
                <Button variant="text" onClick={handleReset}>
                  Reset
                </Button>
              </Stack>
            </Grid>
          </Grid>

          <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
            {listStatus === "loading" ? <LinearProgress /> : null}
            <Stack spacing={2} sx={{ p: { xs: 2, md: 2.5 } }}>
              <AppDataTable
                columns={columns}
                rows={list}
                emptyState="No announcements matched the selected filters."
              />
              <TablePagination
                component="div"
                count={pagination.total}
                page={Math.max(pagination.page - 1, 0)}
                rowsPerPage={pagination.limit}
                onPageChange={(_event, nextPage) =>
                  dispatch(setAnnouncementPage(nextPage + 1))
                }
                onRowsPerPageChange={(event) =>
                  dispatch(setAnnouncementPageSize(Number(event.target.value)))
                }
                rowsPerPageOptions={[10, 20, 30, 50]}
              />
            </Stack>
          </Paper>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            spacing={1.5}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">Recent alerts</Typography>
              <Typography variant="body2" color="text.secondary">
                Notifications with dashboard visibility stay visible here for quick follow-up.
              </Typography>
            </Stack>
            <Button
              variant="text"
              component={RouterLink}
              to={user?.role === "admin" ? "/admin/communication" : "/staff/communication"}
            >
              Refresh workspace
            </Button>
          </Stack>

          {(summary.data?.recentNotifications ?? []).length > 0 ? (
            <Grid container spacing={2}>
              {summary.data.recentNotifications.slice(0, 4).map((notification) => (
                <Grid item xs={12} md={6} key={notification.id}>
                  <Paper
                    sx={{
                      p: 2,
                      borderRadius: 4,
                      border: "1px solid rgba(14, 32, 88, 0.08)",
                    }}
                  >
                    <Stack spacing={1.25}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        spacing={1}
                      >
                        <Stack spacing={0.4}>
                          <Typography variant="subtitle2">{notification.title}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {notification.summary || "No summary available."}
                          </Typography>
                        </Stack>
                        <CommunicationPriorityChip value={notification.priority} />
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {formatDateTime(notification.publishedAt || notification.createdAt)}
                      </Typography>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2" color="text.secondary">
                          {notification.isRead ? "Read" : "Unread"}
                        </Typography>
                        {!notification.isRead ? (
                          <Button
                            size="small"
                            startIcon={<NotificationsActiveRoundedIcon />}
                            onClick={() => dispatch(markNotificationAsRead(notification.id))}
                          >
                            Mark as read
                          </Button>
                        ) : null}
                      </Stack>
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Box
              sx={{
                p: 3,
                borderRadius: 4,
                border: "1px dashed rgba(14, 32, 88, 0.16)",
                textAlign: "center",
              }}
            >
              <Typography variant="subtitle2">No recent alerts</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Published alerts and notification activity will surface here once communication starts flowing.
              </Typography>
            </Box>
          )}
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(pendingAction)}
        title="Archive announcement?"
        description="Archived announcements stay in history, but they will no longer appear as active communication."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Archive"}
        confirmColor="error"
        onClose={() => setPendingAction(null)}
        onConfirm={handleArchive}
      >
        <Typography variant="body2">
          {pendingAction?.title ?? "This announcement"} will be archived for the current school workspace.
        </Typography>
      </AppDialog>
    </Stack>
  );
};

export default CommunicationCenterPage;
