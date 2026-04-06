import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Divider from "@mui/material/Divider";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { alpha } from "@mui/material/styles";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";

import {
  fetchCommunicationSummary,
  markNotificationAsRead,
} from "../../features/communication/communicationSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const DashboardTopbar = ({
  activeModule,
  isDesktop,
  onMenuOpen,
  onGoHome,
  onQuickSearch,
  user,
}) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchValue, setSearchValue] = useState("");
  const [notificationAnchorEl, setNotificationAnchorEl] = useState(null);
  const summary = useAppSelector((state) => state.communication.summary);
  const unreadCount = summary.data?.unreadCount ?? 0;
  const recentNotifications = summary.data?.recentNotifications ?? [];
  const notificationsOpen = Boolean(notificationAnchorEl);

  useEffect(() => {
    if (user?.id && summary.status === "idle") {
      dispatch(fetchCommunicationSummary());
    }
  }, [dispatch, summary.status, user?.id]);

  const notificationBasePath = useMemo(() => {
    if (user?.role === "admin") {
      return "/admin/communication";
    }

    if (user?.role === "staff") {
      return "/staff/communication";
    }

    return "/student/notifications";
  }, [user?.role]);

  const handleSearchSubmit = (event) => {
    if (event.key !== "Enter") {
      return;
    }

    onQuickSearch(searchValue);
  };

  const handleNotificationOpen = (event) => {
    setNotificationAnchorEl(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await dispatch(markNotificationAsRead(notification.id)).unwrap();
      } catch {
        // The list view and slice keep the current error state.
      }
    }

    handleNotificationClose();

    if (user?.role === "student") {
      navigate("/student/notifications");
      return;
    }

    if (notification.announcementId) {
      navigate(`${notificationBasePath}/${notification.announcementId}`);
      return;
    }

    navigate(notificationBasePath);
  };

  return (
    <Toolbar sx={{ gap: 2, minHeight: { xs: 76, md: 82 }, px: { xs: 2, md: 3 } }}>
      {!isDesktop ? (
        <IconButton
          onClick={onMenuOpen}
          sx={{
            bgcolor: alpha("#0e2058", 0.03),
            border: "1px solid rgba(14, 32, 88, 0.08)",
          }}
        >
          <MenuRoundedIcon />
        </IconButton>
      ) : null}

      <Stack spacing={0.5} sx={{ flexGrow: 1, minWidth: 0 }}>
        <Breadcrumbs
          separator="/"
          sx={{
            "& .MuiTypography-root": {
              fontSize: "0.72rem",
              color: "text.secondary",
              fontWeight: 600,
            },
          }}
        >
          <Typography>Workspace</Typography>
          <Typography>{activeModule?.section ?? "Operations"}</Typography>
          <Typography color="text.primary">
            {activeModule?.navLabel ?? "Overview"}
          </Typography>
        </Breadcrumbs>
        <Typography variant="h5" sx={{ fontSize: { xs: "1.1rem", md: "1.25rem" } }}>
          {activeModule?.title ?? "Workspace"}
        </Typography>
      </Stack>

      {isDesktop ? (
        <TextField
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          onKeyDown={handleSearchSubmit}
          placeholder="Search modules"
          sx={{ width: 300 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon color="action" fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      ) : null}

      <IconButton
        onClick={handleNotificationOpen}
        sx={{
          bgcolor: alpha("#0e2058", 0.03),
          border: "1px solid rgba(14, 32, 88, 0.08)",
        }}
      >
        <Badge color="primary" badgeContent={unreadCount > 99 ? "99+" : unreadCount}>
          <NotificationsRoundedIcon fontSize="small" />
        </Badge>
      </IconButton>

      <Menu
        anchorEl={notificationAnchorEl}
        open={notificationsOpen}
        onClose={handleNotificationClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{
          sx: {
            width: 360,
            borderRadius: 3,
            mt: 1,
          },
        }}
      >
        <MenuItem disableRipple sx={{ opacity: 1, cursor: "default" }}>
          <Stack spacing={0.35} sx={{ width: "100%" }}>
            <Typography variant="subtitle2">Notifications</Typography>
            <Typography variant="body2" color="text.secondary">
              {unreadCount} unread updates in your workspace.
            </Typography>
          </Stack>
        </MenuItem>
        <Divider />
        {recentNotifications.length > 0 ? (
          recentNotifications.slice(0, 5).map((notification) => (
            <MenuItem
              key={notification.id}
              onClick={() => handleNotificationClick(notification)}
              sx={{ alignItems: "flex-start", py: 1.35 }}
            >
              <ListItemText
                primary={notification.title}
                secondary={notification.summary || notification.content}
                primaryTypographyProps={{
                  fontWeight: notification.isRead ? 600 : 700,
                }}
                secondaryTypographyProps={{
                  sx: {
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  },
                }}
              />
            </MenuItem>
          ))
        ) : (
          <MenuItem disableRipple sx={{ opacity: 1, cursor: "default" }}>
            <Typography variant="body2" color="text.secondary">
              No notifications are available yet.
            </Typography>
          </MenuItem>
        )}
        <Divider />
        <MenuItem
          onClick={() => {
            handleNotificationClose();
            navigate(notificationBasePath);
          }}
        >
          <Typography variant="body2" fontWeight={600}>
            View all notifications
          </Typography>
        </MenuItem>
      </Menu>

      <Stack direction="row" spacing={1.1} alignItems="center">
        <Avatar sx={{ bgcolor: "secondary.main", width: 38, height: 38 }}>
          {user?.profile?.firstName?.charAt(0)?.toUpperCase() ?? "U"}
        </Avatar>
        {isDesktop ? (
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2">
              {`${user?.profile?.firstName ?? ""} ${user?.profile?.lastName ?? ""}`.trim()}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.role ?? "workspace"}
            </Typography>
          </Box>
        ) : null}
      </Stack>

      <Button variant="contained" startIcon={<HomeRoundedIcon />} onClick={onGoHome}>
        Home
      </Button>
    </Toolbar>
  );
};

export default DashboardTopbar;
