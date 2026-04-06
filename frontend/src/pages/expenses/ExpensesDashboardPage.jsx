import { useEffect } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import LocalAtmRoundedIcon from "@mui/icons-material/LocalAtmRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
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
  canManageExpenses,
} from "../../features/expenses/expensesAccess";
import { fetchExpensesSummary } from "../../features/expenses/expensesSlice";
import { formatCurrency } from "../../features/expenses/expensesHelpers";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import useAuth from "../../hooks/useAuth";
import { formatDate } from "../../utils/formatting";

const ExpensesDashboardPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, status, error } = useAppSelector((state) => state.expenses.summary);

  useEffect(() => {
    dispatch(fetchExpensesSummary());
  }, [dispatch]);

  const quickLinks = [
    {
      title: "Expense Categories",
      description: "Maintain finance heads and lifecycle status for operational spending.",
      icon: CategoryRoundedIcon,
      path: "categories",
    },
    {
      title: "Party Master",
      description: "Manage vendors, contractors, and finance counterparties with contact metadata.",
      icon: StorefrontRoundedIcon,
      path: "parties",
    },
    {
      title: "Expense Vouchers",
      description: "Create, post, and review expense entries with finance-ready voucher data.",
      icon: ReceiptLongRoundedIcon,
      path: "entries",
    },
    {
      title: "Cashbook",
      description: "Review posted debit transactions and payment voucher activity in one ledger view.",
      icon: LocalAtmRoundedIcon,
      path: "cashbook",
    },
  ];

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel="Expense control and cashbook visibility"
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
              <Typography variant="h6">Expense workspace</Typography>
              <Typography variant="body2" color="text.secondary">
                Move from master setup to voucher entry and cashbook visibility through one structured finance module.
              </Typography>
            </Stack>

            {canManageExpenses(user) ? (
              <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                <Button
                  variant="outlined"
                  onClick={() => navigate(`${page.basePath}/categories/new`)}
                >
                  New Category
                </Button>
                <Button
                  variant="contained"
                  onClick={() => navigate(`${page.basePath}/entries/new`)}
                >
                  New Expense
                </Button>
              </Stack>
            ) : null}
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

      <Grid container spacing={3}>
        <Grid item xs={12} xl={4}>
          <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, height: "100%" }}>
            <Stack spacing={1.25}>
              <Typography variant="h6">Finance snapshot</Typography>
              <Typography variant="body2" color="text.secondary">
                Posted expense totals and cashbook activity are surfaced here for quick daily review.
              </Typography>
              <Typography variant="body2">
                Monthly spend: {formatCurrency(data?.financeSnapshot?.monthlyExpenseTotal)}
              </Typography>
              <Typography variant="body2">
                Total posted: {formatCurrency(data?.financeSnapshot?.totalExpenses)}
              </Typography>
              <Typography variant="body2">
                Active cashbook entries: {data?.financeSnapshot?.activeCashbookEntries ?? 0}
              </Typography>
              {status === "loading" && !data ? (
                <Typography variant="body2" color="text.secondary">
                  Loading finance snapshot...
                </Typography>
              ) : null}
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} xl={8}>
          <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
            <Stack spacing={1.5}>
              <Typography variant="h6">Recent cashbook activity</Typography>
              <Typography variant="body2" color="text.secondary">
                The latest finance movements help reviewers understand what was recently posted or voided.
              </Typography>
              {(data?.recentTransactions ?? []).length > 0 ? (
                (data.recentTransactions ?? []).map((record) => (
                  <Stack
                    key={record.id}
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    spacing={1}
                    sx={{
                      py: 1.25,
                      borderBottom: "1px solid rgba(15, 23, 42, 0.06)",
                    }}
                  >
                    <Stack spacing={0.35}>
                      <Typography variant="body2">{record.voucherNumber}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {record.partySnapshot?.partyName || record.categorySnapshot?.categoryName || "Finance transaction"}
                      </Typography>
                    </Stack>
                    <Stack spacing={0.35} alignItems={{ xs: "flex-start", md: "flex-end" }}>
                      <Typography variant="body2">{formatCurrency(record.amount)}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(record.transactionDate)}
                      </Typography>
                    </Stack>
                  </Stack>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No cashbook transactions are available yet.
                </Typography>
              )}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default ExpensesDashboardPage;
