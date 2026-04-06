import { useEffect } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import AssignmentTurnedInRoundedIcon from "@mui/icons-material/AssignmentTurnedInRounded";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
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
import { fetchExamSummary } from "../../features/exams/examsSlice";
import {
  canEnterExamMarks,
  canManageExamSchedules,
  canViewExamResults,
} from "../../features/exams/examsAccess";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const ExamsDashboardPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, status, error } = useAppSelector((state) => state.exams.summary);
  const isAdmin = canManageExamSchedules(user);
  const marksPath = user?.role === "staff" ? `${page.basePath}/entry` : `${page.basePath}/marks`;
  const resultsPath = user?.role === "staff" ? `${page.basePath}/results` : `${page.basePath}/results`;

  useEffect(() => {
    dispatch(fetchExamSummary());
  }, [dispatch]);

  const quickLinks = [
    {
      title: "Exam Schedules",
      description: "Plan and publish exam windows with class, section, and subject-level dates.",
      icon: EventNoteRoundedIcon,
      path: `${page.basePath}/schedules`,
      visible: isAdmin,
    },
    {
      title: "Marks Entry",
      description: "Load the subject-wise register and update student marks with role-aware access.",
      icon: AssignmentTurnedInRoundedIcon,
      path: marksPath,
      visible: canEnterExamMarks(user),
    },
    {
      title: "Class Results",
      description: "Review result sheets, rankings, and performance summaries by exam schedule.",
      icon: FactCheckRoundedIcon,
      path: resultsPath,
      visible: canViewExamResults(user),
    },
    {
      title: "Exam Type Setup",
      description: "Maintain reusable exam type masters without duplicating reference data in this module.",
      icon: TuneRoundedIcon,
      path: user?.role === "staff" ? "/staff/master-setup/exam-types" : "/admin/master-setup/exam-types",
      visible: true,
      absolute: true,
    },
  ].filter((item) => item.visible);

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={user?.role === "staff" ? "Marks workspace" : "Assessment control"}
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
              <Typography variant="h6">Assessment workspace</Typography>
              <Typography variant="body2" color="text.secondary">
                Move from schedule planning to marks entry and result publishing in one module-aware surface.
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              {isAdmin ? (
                <Button variant="outlined" onClick={() => navigate(`${page.basePath}/schedules/new`)}>
                  New Schedule
                </Button>
              ) : null}
              {canEnterExamMarks(user) ? (
                <Button variant="contained" onClick={() => navigate(marksPath)}>
                  Open Marks Entry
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
                    to={link.absolute ? link.path : `${link.path}`}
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

          {status === "loading" && !data ? (
            <Typography variant="body2" color="text.secondary">
              Loading exam summary...
            </Typography>
          ) : null}
        </Stack>
      </Paper>
    </Stack>
  );
};

export default ExamsDashboardPage;
