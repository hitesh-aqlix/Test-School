import { useEffect, useMemo } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import AltRouteRoundedIcon from "@mui/icons-material/AltRouteRounded";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import DirectionsBusRoundedIcon from "@mui/icons-material/DirectionsBusRounded";
import FmdGoodRoundedIcon from "@mui/icons-material/FmdGoodRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import PersonPinCircleRoundedIcon from "@mui/icons-material/PersonPinCircleRounded";
import {
  Alert,
  Box,
  Button,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import MetricCard from "../../components/common/MetricCard";
import PageHero from "../../components/common/PageHero";
import {
  canAssignTransport,
  canManageTransport,
} from "../../features/transport/transportAccess";
import { fetchTransportSummary } from "../../features/transport/transportSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import useAuth from "../../hooks/useAuth";
import { ROLES } from "../../constants/roles";

const TransportDashboardPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, status, error } = useAppSelector((state) => state.transport.summary);

  useEffect(() => {
    dispatch(fetchTransportSummary());
  }, [dispatch]);

  const quickLinks = useMemo(() => {
    const adminLinks = [
      {
        title: "Route Directory",
        description: "Review and publish route definitions with fleet and fee metadata.",
        icon: AltRouteRoundedIcon,
        path: "routes",
      },
      {
        title: "Assignments",
        description: "Assign students to active transport routes and keep fee-ready fields in sync.",
        icon: LocalShippingRoundedIcon,
        path: "assignments",
      },
      {
        title: "Location Master",
        description: "Maintain pickup points, areas, landmarks, and distance coverage.",
        icon: FmdGoodRoundedIcon,
        path: "locations",
      },
      {
        title: "Vehicle Management",
        description: "Manage fleet capacity, registrations, and transport readiness.",
        icon: DirectionsBusRoundedIcon,
        path: "vehicles",
      },
      {
        title: "Driver Management",
        description: "Maintain driver profiles, license validity, and transport staffing coverage.",
        icon: PersonPinCircleRoundedIcon,
        path: "drivers",
      },
    ];

    if (user?.role === ROLES.STAFF) {
      return adminLinks.filter((link) => ["Route Directory", "Assignments"].includes(link.title));
    }

    return adminLinks;
  }, [user?.role]);

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel="Routes, fleet, and student transport"
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={3}>
        {(data?.metrics ?? []).map((metric) => (
          <Grid item xs={12} md={6} xl={3} key={metric.title}>
            <MetricCard
              title={metric.title}
              value={metric.value}
              context={metric.context}
            />
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            justifyContent="space-between"
            spacing={2}
            alignItems={{ xs: "flex-start", lg: "center" }}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">Transport workspace</Typography>
              <Typography variant="body2" color="text.secondary">
                Keep pickup locations, route planning, fleet coverage, and student assignments coordinated from one module.
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              {canManageTransport(user) ? (
                <Button variant="outlined" onClick={() => navigate(`${page.basePath}/routes/new`)}>
                  New Route
                </Button>
              ) : null}
              {canAssignTransport(user) ? (
                <Button variant="contained" onClick={() => navigate(`${page.basePath}/assignments`)}>
                  Manage Assignments
                </Button>
              ) : null}
            </Stack>
          </Stack>

          <Grid container spacing={2}>
            {quickLinks.map((link) => {
              const Icon = link.icon;

              return (
                <Grid item xs={12} md={6} xl={3} key={link.title}>
                  <Paper
                    component={RouterLink}
                    to={`${page.basePath}/${link.path}`}
                    sx={{
                      display: "block",
                      p: 2.5,
                      borderRadius: 4,
                      textDecoration: "none",
                      color: "text.primary",
                      border: "1px solid rgba(14, 32, 88, 0.08)",
                    }}
                  >
                    <Stack spacing={2}>
                      <Stack direction="row" justifyContent="space-between">
                        <Box
                          sx={{
                            width: 42,
                            height: 42,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: 3,
                            bgcolor: "rgba(14, 32, 88, 0.06)",
                            color: "secondary.main",
                          }}
                        >
                          <Icon fontSize="small" />
                        </Box>
                        <ArrowOutwardRoundedIcon sx={{ color: "primary.main", fontSize: 18 }} />
                      </Stack>
                      <Stack spacing={0.5}>
                        <Typography variant="subtitle1">{link.title}</Typography>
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

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={1.25}>
          <Typography variant="h6">Top route coverage</Typography>
          <Typography variant="body2" color="text.secondary">
            Routes with the highest student coverage surface here so transport planning decisions stay visible.
          </Typography>
          {(data?.topRoutes ?? []).length > 0 ? (
            <Stack spacing={1.25}>
              {data.topRoutes.map((route) => (
                <Stack
                  key={route.routeId}
                  direction={{ xs: "column", md: "row" }}
                  justifyContent="space-between"
                  spacing={1}
                  sx={{
                    py: 1.25,
                    borderBottom: "1px solid rgba(15, 23, 42, 0.06)",
                  }}
                >
                  <Typography variant="body2">{route.routeName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {route.assignedStudents} assigned students
                  </Typography>
                </Stack>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {status === "loading"
                ? "Loading transport summary..."
                : "No transport assignments are available yet."}
            </Typography>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
};

export default TransportDashboardPage;
