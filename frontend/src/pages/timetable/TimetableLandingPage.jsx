import { useEffect } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import CalendarViewWeekRoundedIcon from "@mui/icons-material/CalendarViewWeekRounded";
import PersonSearchRoundedIcon from "@mui/icons-material/PersonSearchRounded";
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
  fetchTimetableSummary,
} from "../../features/timetable/timetableSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const quickLinks = [
  {
    title: "Period Master",
    description: "Configure daily periods, breaks, and ordered session timings for the school.",
    icon: AccessTimeRoundedIcon,
    path: "periods",
  },
  {
    title: "Class Timetables",
    description: "Publish weekly timetables by class, section, subject, and teacher assignment.",
    icon: CalendarViewWeekRoundedIcon,
    path: "class",
  },
  {
    title: "Teacher Views",
    description: "Inspect teacher-wise weekly schedules and slot allocation coverage.",
    icon: PersonSearchRoundedIcon,
    path: "teachers",
  },
];

const TimetableLandingPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { data, status, error } = useAppSelector((state) => state.timetable.summary);

  useEffect(() => {
    dispatch(fetchTimetableSummary());
  }, [dispatch]);

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel="Weekly scheduling control"
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={3}>
        {(data?.metrics ?? []).map((metric) => (
          <Grid item xs={12} md={6} lg={3} key={metric.title}>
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
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", lg: "center" }}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">Timetable Operations</Typography>
              <Typography variant="body2" color="text.secondary">
                Manage the period framework first, then publish class timetables and inspect teacher views from one workspace.
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              <Button variant="contained" onClick={() => navigate(`${page.basePath}/periods/new`)}>
                Add Period
              </Button>
              <Button variant="outlined" onClick={() => navigate(`${page.basePath}/class/new`)}>
                Create Timetable
              </Button>
            </Stack>
          </Stack>

          <Grid container spacing={2}>
            {quickLinks.map((link) => {
              const Icon = link.icon;

              return (
                <Grid item xs={12} md={6} xl={4} key={link.title}>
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

      {status === "loading" && !data ? (
        <Paper sx={{ p: 3, borderRadius: 4 }}>
          <Typography variant="body2" color="text.secondary">
            Loading timetable overview...
          </Typography>
        </Paper>
      ) : null}
    </Stack>
  );
};

export default TimetableLandingPage;
