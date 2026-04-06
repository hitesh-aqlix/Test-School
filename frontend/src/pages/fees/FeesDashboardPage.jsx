import { useEffect } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import RuleFolderRoundedIcon from "@mui/icons-material/RuleFolderRounded";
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
  canAssignFees,
  canCollectFees,
  canManageFeeStructures,
} from "../../features/fees/feesAccess";
import { fetchFeesSummary } from "../../features/fees/feesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import useAuth from "../../hooks/useAuth";
import { formatCurrency } from "../../features/fees/feesHelpers";

const FeesDashboardPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, status, error } = useAppSelector((state) => state.fees.summary);

  useEffect(() => {
    dispatch(fetchFeesSummary());
  }, [dispatch]);

  const quickLinks = [
    {
      title: "Fee Structures",
      description: "Maintain reusable billing templates across academic years, classes, and sections.",
      icon: RuleFolderRoundedIcon,
      path: "structures",
      visible: true,
    },
    {
      title: "Fee Assignments",
      description: "Assign student-wise fees from structures or custom fee heads with due dates and concessions.",
      icon: AssignmentRoundedIcon,
      path: "assignments",
      visible: true,
    },
    {
      title: "Collections",
      description: "Record payments, post receipts, and review collection history with payment references.",
      icon: PaymentsRoundedIcon,
      path: "collect",
      visible: true,
    },
    {
      title: "Pending Dues",
      description: "Track outstanding balances and prioritize overdue student accounts for follow-up.",
      icon: ReceiptLongRoundedIcon,
      path: "pending",
      visible: true,
    },
  ].filter((link) => link.visible);

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel="Billing and collections control"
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
              <Typography variant="h6">Finance workspace</Typography>
              <Typography variant="body2" color="text.secondary">
                Move from fee template setup to student assignments, collections, and outstanding dues from one role-aware workspace.
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
              {canManageFeeStructures(user) ? (
                <Button
                  variant="outlined"
                  onClick={() => navigate(`${page.basePath}/structures/new`)}
                >
                  New Structure
                </Button>
              ) : null}
              {canAssignFees(user) ? (
                <Button
                  variant="outlined"
                  onClick={() => navigate(`${page.basePath}/assignments/new`)}
                >
                  Assign Fee
                </Button>
              ) : null}
              {canCollectFees(user) ? (
                <Button
                  variant="contained"
                  onClick={() => navigate(`${page.basePath}/collect`)}
                >
                  Collect Payment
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
          <Typography variant="h6">Collection snapshot</Typography>
          <Typography variant="body2" color="text.secondary">
            Posted collections and balances are ready for receipt generation and finance follow-up.
          </Typography>
          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap>
            <Typography variant="body2">
              Total payable: {formatCurrency(data?.collectionSummary?.totalPayable)}
            </Typography>
            <Typography variant="body2">
              Collected: {formatCurrency(data?.collectionSummary?.amountCollected)}
            </Typography>
            <Typography variant="body2">
              Pending: {formatCurrency(data?.collectionSummary?.totalBalance)}
            </Typography>
            <Typography variant="body2">
              Late fee: {formatCurrency(data?.collectionSummary?.lateFeeCollected)}
            </Typography>
          </Stack>
          {status === "loading" && !data ? (
            <Typography variant="body2" color="text.secondary">
              Loading finance summary...
            </Typography>
          ) : null}
        </Stack>
      </Paper>
    </Stack>
  );
};

export default FeesDashboardPage;
