import { useEffect } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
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
import { academicsEntityGroups } from "../../constants/academics/academicsDefinitions";
import { canManageAcademicEntity } from "../../features/academics/academicsAccess";
import AcademicCalendarPanel from "../../features/academics/components/AcademicCalendarPanel";
import {
  fetchAcademicCalendar,
  fetchAcademicSummary,
} from "../../features/academics/academicsSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const AcademicsLandingPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { summary, calendar } = useAppSelector((state) => state.academics);

  useEffect(() => {
    dispatch(fetchAcademicSummary());
    dispatch(fetchAcademicCalendar());
  }, [dispatch]);

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel="Academic control center"
      />

      {summary.error ? <Alert severity="error">{summary.error}</Alert> : null}
      {calendar.error ? <Alert severity="error">{calendar.error}</Alert> : null}

      <Grid container spacing={3}>
        {(summary.data?.metrics ?? []).map((metric) => (
          <Grid item xs={12} md={6} lg={4} xl={3} key={metric.title}>
            <MetricCard
              title={metric.title}
              value={metric.value}
              context={metric.context}
            />
          </Grid>
        ))}
      </Grid>

      {academicsEntityGroups.map((group) => (
        <Paper key={group.title} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
          <Stack spacing={2.5}>
            <Stack spacing={0.5}>
              <Typography variant="h6">{group.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                Shared academic workflows are grouped here so subject allocation, staffing, and calendar planning stay connected.
              </Typography>
            </Stack>
            <Grid container spacing={2}>
              {group.items.map((definition) => {
                const Icon = definition.icon;
                const canCreate = canManageAcademicEntity(user, definition.key);

                return (
                  <Grid item xs={12} md={6} xl={4} key={definition.key}>
                    <Paper
                      component={RouterLink}
                      to={`${page.basePath}/${definition.key}`}
                      sx={{
                        display: "block",
                        p: 2.5,
                        borderRadius: 4,
                        textDecoration: "none",
                        color: "text.primary",
                        border: "1px solid rgba(14, 32, 88, 0.08)",
                        transition: "border-color 160ms ease, box-shadow 160ms ease",
                        "&:hover": {
                          borderColor: "rgba(255, 140, 26, 0.45)",
                          boxShadow: "0 12px 24px -18px rgba(14, 32, 88, 0.28)",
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
                          <ArrowOutwardRoundedIcon
                            sx={{ fontSize: 18, color: "primary.main" }}
                          />
                        </Stack>
                        <Stack spacing={0.6}>
                          <Typography variant="subtitle1">
                            {definition.pluralLabel}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {definition.listDescription}
                          </Typography>
                        </Stack>
                        <Stack
                          direction="row"
                          spacing={1}
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Typography variant="caption" color="text.secondary">
                            {canCreate ? "Manageable from this workspace" : "Read visibility in this workspace"}
                          </Typography>
                          {canCreate ? (
                            <Button
                              size="small"
                              variant="text"
                              onClick={(event) => {
                                event.preventDefault();
                                navigate(`${page.basePath}/${definition.key}/new`);
                              }}
                            >
                              Add
                            </Button>
                          ) : null}
                        </Stack>
                      </Stack>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Stack>
        </Paper>
      ))}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Academic Calendar</Typography>
            <Typography variant="body2" color="text.secondary">
              Upcoming events and holidays across the current academic planning window.
            </Typography>
          </Stack>
          <AcademicCalendarPanel
            items={calendar.data?.items ?? []}
            emptyState="No academic calendar records are scheduled in the selected window."
          />
        </Stack>
      </Paper>
    </Stack>
  );
};

export default AcademicsLandingPage;
