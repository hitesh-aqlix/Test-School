import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import SupportAgentRoundedIcon from "@mui/icons-material/SupportAgentRounded";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FormTextField from "../components/forms/FormTextField";
import { clearAuthError, login } from "../features/auth/authSlice";
import useAuth from "../hooks/useAuth";
import { useAppDispatch } from "../hooks/useRedux";
import { getDefaultRouteForRole } from "../constants/navigation/navigationConfig";

const valueProps = [
  {
    icon: ShieldRoundedIcon,
    title: "Secure role-based access",
    description:
      "JWT access, refresh rotation, protected routes, and backend authorization checks.",
  },
  {
    icon: AutoStoriesRoundedIcon,
    title: "Academic and operations ready",
    description:
      "Built to expand cleanly into attendance, marks, fees, reports, and communication workflows.",
  },
  {
    icon: SupportAgentRoundedIcon,
    title: "SaaS-grade experience",
    description:
      "Responsive workspace, shared layouts, centralized state, and scalable module boundaries.",
  },
];

const LoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error } = useAuth();
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });

  const redirectTo =
    typeof location.state?.from?.pathname === "string"
      ? location.state.from.pathname
      : null;

  const isSubmitting = status === "loading";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setCredentials((current) => ({
      ...current,
      [name]: value,
    }));

    if (error) {
      dispatch(clearAuthError());
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const session = await dispatch(login(credentials)).unwrap();
      navigate(redirectTo ?? getDefaultRouteForRole(session.user.role), {
        replace: true,
      });
    } catch (_error) {
      // Error state is already handled in Redux.
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        py: { xs: 4, md: 6 },
        background: "linear-gradient(180deg, #f7f8fc 0%, #f2f5fa 100%)",
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={3} alignItems="stretch">
          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                height: "100%",
                p: { xs: 3, md: 4.5 },
                borderRadius: 6,
                background: "linear-gradient(180deg, #122a67 0%, #0e2058 100%)",
                color: "common.white",
                position: "relative",
                overflow: "hidden",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: 4,
                  height: "100%",
                  backgroundColor: "primary.main",
                },
              }}
            >
              <Stack spacing={3} sx={{ position: "relative" }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="overline" sx={{ color: "rgba(255,255,255,0.72)" }}>
                    Vidhyadhristi ERP
                  </Typography>
                  <Chip
                    icon={<BoltRoundedIcon sx={{ color: "inherit !important" }} />}
                    label="Enterprise workspace"
                    sx={{
                      bgcolor: "rgba(255,255,255,0.06)",
                      color: "common.white",
                      border: "1px solid rgba(255,255,255,0.14)",
                    }}
                  />
                </Stack>
                <Stack spacing={1.25}>
                  <Typography variant="h3">
                    School administration with a sharper product experience.
                  </Typography>
                  <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.8)" }}>
                    A secure, scalable platform for administrators, staff, and students to work from one coordinated ERP foundation.
                  </Typography>
                </Stack>

                <Stack spacing={2}>
                  {valueProps.map((item) => {
                    const Icon = item.icon;

                    return (
                      <Stack
                        key={item.title}
                        direction="row"
                        spacing={1.75}
                        alignItems="flex-start"
                        sx={{
                          p: 1.75,
                          border: "1px solid rgba(255,255,255,0.12)",
                          bgcolor: "rgba(255,255,255,0.04)",
                          borderRadius: 5,
                        }}
                      >
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            display: "grid",
                            placeItems: "center",
                            borderRadius: 3,
                            bgcolor: "rgba(255, 255, 255, 0.1)",
                          }}
                        >
                          <Icon fontSize="small" />
                        </Box>
                        <Box>
                          <Typography variant="subtitle1">{item.title}</Typography>
                          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.74)" }}>
                            {item.description}
                          </Typography>
                        </Box>
                      </Stack>
                    );
                  })}
                </Stack>
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                p: { xs: 3, md: 4.5 },
                borderRadius: 6,
                height: "100%",
              }}
            >
              <Stack spacing={3}>
                <Stack spacing={1}>
                  <Typography variant="h4">Sign in</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Continue into your secured role-based workspace.
                  </Typography>
                </Stack>

                {error ? <Alert severity="error">{error}</Alert> : null}

                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={2.5}>
                    <FormTextField
                      label="Email address"
                      name="email"
                      type="email"
                      value={credentials.email}
                      onChange={handleChange}
                      autoComplete="email"
                      fullWidth
                      required
                    />
                    <FormTextField
                      label="Password"
                      name="password"
                      type="password"
                      value={credentials.password}
                      onChange={handleChange}
                      autoComplete="current-password"
                      fullWidth
                      required
                    />
                    <Button
                      type="submit"
                      size="large"
                      variant="contained"
                      startIcon={<LockRoundedIcon />}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Signing in..." : "Sign in securely"}
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default LoginPage;
