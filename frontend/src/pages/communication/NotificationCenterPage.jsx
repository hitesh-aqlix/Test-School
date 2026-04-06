import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  MenuItem,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import FormTextField from "../../components/forms/FormTextField";
import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import {
  communicationCategoryOptions,
  defaultNotificationFilters,
  notificationReadOptions,
} from "../../constants/communication/communicationConstants";
import CommunicationPriorityChip from "../../features/communication/components/CommunicationPriorityChip";
import {
  fetchCommunicationSummary,
  fetchMyNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  setNotificationFilters,
  setNotificationPage,
  setNotificationPageSize,
} from "../../features/communication/communicationSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDateTime } from "../../utils/formatting";

const NotificationCenterPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const summary = useAppSelector((state) => state.communication.summary);
  const bucket = useAppSelector((state) => state.communication.notifications);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const [searchValue, setSearchValue] = useState(defaultNotificationFilters.search);

  useEffect(() => {
    dispatch(fetchCommunicationSummary());
  }, [dispatch]);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(setNotificationFilters({ search: searchValue }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchMyNotifications());
  }, [
    dispatch,
    filters.search,
    filters.category,
    filters.isRead,
    pagination.page,
    pagination.limit,
  ]);

  const columns = useMemo(
    () => [
      {
        key: "title",
        label: "Notification",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.summary || row.content || "No preview available."}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "category",
        label: "Category",
        render: (value, row) => (
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
              {value}
            </Typography>
            <CommunicationPriorityChip value={row.priority} />
          </Stack>
        ),
      },
      {
        key: "publishedAt",
        label: "Published",
        render: (value, row) => formatDateTime(value || row.createdAt),
      },
      {
        key: "isRead",
        label: "State",
        render: (value) => (value ? "Read" : "Unread"),
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) =>
          row.isRead ? (
            <Typography variant="body2" color="text.secondary">
              Viewed
            </Typography>
          ) : (
            <RowActionMenu
              actions={[
                {
                  label: "Mark as read",
                  onClick: () => dispatch(markNotificationAsRead(row.id)),
                },
              ]}
            />
          ),
      },
    ],
    [dispatch],
  );

  const handleReset = () => {
    setSearchValue(defaultNotificationFilters.search);
    dispatch(setNotificationFilters(defaultNotificationFilters));
  };

  if (summary.status === "loading" && !summary.data && listStatus === "idle") {
    return <FullScreenLoader message="Loading notifications..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle="Track announcements, alerts, reminders, and unread updates in one notification center."
        chipLabel={`${summary.data?.unreadCount ?? 0} unread`}
      />

      {summary.error ? <Alert severity="error">{summary.error}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">Inbox</Typography>
              <Typography variant="body2" color="text.secondary">
                Review unread alerts first, then keep your communication history searchable by category and state.
              </Typography>
            </Stack>
            <Button
              variant="contained"
              disabled={mutationStatus === "loading" || (summary.data?.unreadCount ?? 0) === 0}
              onClick={() => dispatch(markAllNotificationsAsRead())}
            >
              Mark all as read
            </Button>
          </Stack>

          <Stack direction={{ xs: "column", lg: "row" }} spacing={1.5}>
            <FormTextField
              label="Search"
              placeholder="Search notifications"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
            />
            <FormTextField
              select
              label="Category"
              value={filters.category}
              onChange={(event) =>
                dispatch(setNotificationFilters({ category: event.target.value }))
              }
              sx={{ maxWidth: { xs: "100%", lg: 220 } }}
            >
              {communicationCategoryOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              select
              label="Read State"
              value={filters.isRead}
              onChange={(event) =>
                dispatch(setNotificationFilters({ isRead: event.target.value }))
              }
              sx={{ maxWidth: { xs: "100%", lg: 180 } }}
            >
              {notificationReadOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
            <Button variant="text" onClick={handleReset}>
              Reset
            </Button>
          </Stack>

          <AppDataTable
            columns={columns}
            rows={list}
            emptyState="No notifications matched the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(setNotificationPage(nextPage + 1))
            }
            onRowsPerPageChange={(event) =>
              dispatch(setNotificationPageSize(Number(event.target.value)))
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>
    </Stack>
  );
};

export default NotificationCenterPage;
