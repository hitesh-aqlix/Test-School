import { useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import {
  Alert,
  Avatar,
  Box,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../components/common/FullScreenLoader";
import MetricCard from "../components/common/MetricCard";
import PageHero from "../components/common/PageHero";
import { getDashboardLinksByRole } from "../constants/navigation/navigationConfig";
import { fetchCommunicationSummary } from "../features/communication/communicationSlice";
import { fetchDashboardOverview } from "../features/dashboard/dashboardSlice";
import useAuth from "../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../hooks/useRedux";
import { titleCase } from "../utils/formatting";

const roleExperienceNotes = {
  admin:
    "Govern school-wide operations, unblock teams quickly, and keep every critical workflow visible at a glance.",
  staff:
    "Focus on execution with less noise, faster module access, and a classroom-first operations surface.",
  student:
    "Use a calmer self-service portal with clear academics, attendance, fees, and announcements in one place.",
};

const SectionHeading = ({ eyebrow, title, description }) => (
  <Stack spacing={0.5}>
    {eyebrow ? (
      <Typography variant="overline" color="text.secondary">
        {eyebrow}
      </Typography>
    ) : null}
    <Typography variant="h6">{title}</Typography>
    {description ? (
      <Typography variant="body2" color="text.secondary">
        {description}
      </Typography>
    ) : null}
  </Stack>
);

const DashboardOverviewPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { overview, status, error } = useAppSelector((state) => state.dashboard);
  const communicationSummary = useAppSelector((state) => state.communication.summary.data);
  const quickLinks = getDashboardLinksByRole(user).slice(0, 4);
  const roleNote = roleExperienceNotes[user.role];

  useEffect(() => {
    dispatch(fetchDashboardOverview());
    dispatch(fetchCommunicationSummary());
  }, [dispatch, user?.role]);

  if (status === "loading" && !overview) {
    return <FullScreenLoader message="Loading dashboard overview..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={overview?.schoolName ?? "Vidhyadhristi ERP"}
        title={overview?.headline ?? page.title}
        subtitle={overview?.subheadline ?? page.description}
        chipLabel={`${titleCase(user.role)} workspace`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={3}>
        {(overview?.quickStats ?? []).map((metric) => (
          <Grid item xs={12} md={4} key={metric.title}>
            <MetricCard
              title={metric.title}
              value={metric.value}
              context={metric.context}
            />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} xl={8}>
          <Stack spacing={3}>
            <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 6 }}>
              <Stack spacing={2.5}>
                <SectionHeading
                  eyebrow="Quick Actions"
                  title="Jump into the most-used modules"
                  description={roleNote}
                />
                <Grid container spacing={2}>
                  {quickLinks.map((link) => {
                    const Icon = link.icon;

                    return (
                      <Grid item xs={12} sm={6} key={link.key}>
                        <Paper
                          component={RouterLink}
                          to={`/${link.path}`}
                          sx={{
                            display: "block",
                            p: 2.5,
                            borderRadius: 5,
                            textDecoration: "none",
                            color: "text.primary",
                            borderTop: "3px solid",
                            borderTopColor: "primary.main",
                            transition: "transform 160ms ease, box-shadow 160ms ease",
                            "&:hover": {
                              transform: "translateY(-2px)",
                              boxShadow: "0 14px 28px -20px rgba(14, 32, 88, 0.3)",
                            },
                          }}
                        >
                          <Stack spacing={2}>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="flex-start"
                            >
                              <Box
                                sx={{
                                  width: 44,
                                  height: 44,
                                  display: "grid",
                                  placeItems: "center",
                                  borderRadius: 4,
                                  bgcolor: "rgba(14, 32, 88, 0.06)",
                                  color: "secondary.main",
                                }}
                              >
                                <Icon fontSize="small" />
                              </Box>
                              <ArrowOutwardRoundedIcon
                                sx={{ color: "primary.main", fontSize: 18 }}
                              />
                            </Stack>
                            <Stack spacing={0.5}>
                              <Typography variant="subtitle1">
                                {link.navLabel}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {link.description}
                              </Typography>
                            </Stack>
                          </Stack>
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              </Stack>
            </Paper>

            <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 6 }}>
              <Stack spacing={2.5}>
                <SectionHeading
                  eyebrow="Priority Queue"
                  title="Operational focus for today"
                  description="The next items that need attention are surfaced here to keep the day moving."
                />
                <List disablePadding>
                  {(overview?.workQueue ?? []).map((task, index) => (
                    <ListItem
                      key={task}
                      disableGutters
                      sx={{
                        py: 1.5,
                        alignItems: "flex-start",
                        borderBottom:
                          index < (overview?.workQueue?.length ?? 0) - 1
                            ? "1px solid rgba(14, 32, 88, 0.06)"
                            : "none",
                      }}
                    >
                      <Stack spacing={1.25} sx={{ width: "100%" }}>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <Box
                            sx={{
                              width: 30,
                              height: 30,
                              display: "grid",
                              placeItems: "center",
                              borderRadius: 3,
                              bgcolor:
                                index === 0 ? "primary.main" : "rgba(14, 32, 88, 0.06)",
                              color: index === 0 ? "common.white" : "secondary.main",
                              fontWeight: 800,
                              fontSize: "0.78rem",
                              flexShrink: 0,
                            }}
                          >
                            {index + 1}
                          </Box>
                          <ListItemText
                            primary={task}
                            primaryTypographyProps={{ fontWeight: 600 }}
                          />
                          <Chip
                            label={index === 0 ? "Now" : "Queued"}
                            color={index === 0 ? "primary" : "default"}
                            size="small"
                            variant={index === 0 ? "filled" : "outlined"}
                          />
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={Math.max(92 - index * 18, 34)}
                        />
                      </Stack>
                    </ListItem>
                  ))}
                </List>
              </Stack>
            </Paper>
          </Stack>
        </Grid>

        <Grid item xs={12} xl={4}>
          <Stack spacing={3} sx={{ height: "100%" }}>
            <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 6 }}>
              <Stack spacing={2}>
                <SectionHeading
                  eyebrow="Workspace Brief"
                  title="Your role-aware operating view"
                  description="This summary adapts by role without changing the underlying access model."
                />
                <Stack spacing={1.25}>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 4,
                      border: "1px solid rgba(14, 32, 88, 0.08)",
                      bgcolor: "rgba(255,255,255,0.88)",
                    }}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          display: "grid",
                          placeItems: "center",
                          borderRadius: 3,
                          bgcolor: "rgba(255, 140, 26, 0.12)",
                          color: "primary.main",
                        }}
                      >
                        <AutoAwesomeRoundedIcon fontSize="small" />
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {roleNote}
                      </Typography>
                    </Stack>
                  </Box>
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 4,
                      border: "1px solid rgba(14, 32, 88, 0.08)",
                      bgcolor: "rgba(255,255,255,0.88)",
                    }}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          display: "grid",
                          placeItems: "center",
                          borderRadius: 3,
                          bgcolor: "rgba(14, 32, 88, 0.06)",
                          color: "secondary.main",
                        }}
                      >
                        <BoltRoundedIcon fontSize="small" />
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        Quick access, tasks, and insights now follow one structured surface system across the app.
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>
              </Stack>
            </Paper>

            <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 6 }}>
              <Stack spacing={2}>
                <SectionHeading
                  eyebrow="Alerts"
                  title="Communication feed"
                  description="Unread or dashboard-pinned communication stays visible here across roles."
                />
                {(communicationSummary?.dashboardAlerts ?? []).length > 0 ? (
                  (communicationSummary.dashboardAlerts ?? []).map((item) => (
                    <Box
                      key={item.id}
                      sx={{
                        p: 2,
                        borderRadius: 4,
                        borderLeft: "3px solid",
                        borderLeftColor: item.priority === "urgent" ? "error.main" : "primary.main",
                        bgcolor: "rgba(14, 32, 88, 0.03)",
                      }}
                    >
                      <Typography variant="subtitle2">{item.title}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {item.summary || item.content}
                      </Typography>
                    </Box>
                  ))
                ) : (
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 4,
                      border: "1px dashed rgba(14, 32, 88, 0.12)",
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      No active dashboard alerts are available right now.
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Paper>

            <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 6 }}>
              <Stack spacing={2}>
                <SectionHeading
                  eyebrow="Spotlight"
                  title="Signals worth noticing"
                  description="Highlights surfaced from the current dashboard payload."
                />
                {(overview?.spotlight ?? []).map((item, index) => (
                  <Box
                    key={item}
                    sx={{
                      p: 2,
                      borderRadius: 4,
                      borderLeft: "3px solid",
                      borderLeftColor: index === 0 ? "primary.main" : "secondary.main",
                      bgcolor: index === 0 ? "rgba(255, 140, 26, 0.06)" : "rgba(14, 32, 88, 0.03)",
                    }}
                  >
                    <Typography variant="body2">{item}</Typography>
                  </Box>
                ))}
              </Stack>
            </Paper>

            <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 6 }}>
              <Stack spacing={2}>
                <SectionHeading
                  eyebrow="Viewer"
                  title="Current session"
                  description="The active signed-in account using this workspace."
                />
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Avatar sx={{ width: 44, height: 44, bgcolor: "secondary.main" }}>
                    {overview?.viewer?.name?.charAt(0)?.toUpperCase() ??
                      user.email?.charAt(0)?.toUpperCase() ??
                      "U"}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1">
                      {overview?.viewer?.name ?? user.email}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {overview?.viewer?.email ?? user.email}
                    </Typography>
                  </Box>
                </Stack>
                <Divider />
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip
                    label={`${titleCase(overview?.viewer?.role ?? user.role)} role`}
                    color="primary"
                  />
                  <Chip label="Secure session" variant="outlined" />
                </Stack>
              </Stack>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default DashboardOverviewPage;
