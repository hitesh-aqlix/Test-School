import React from "react";
import { useNavigate } from "react-router-dom";
import { Container, Box, Stack, Typography, Grid, Card, CardContent, CardActionArea } from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import HistoryIcon from "@mui/icons-material/History";
import SchoolIcon from "@mui/icons-material/School";

const SettingsPage = ({ page }) => {
  const navigate = useNavigate();

  const settingsCards = [
    {
      id: "app",
      title: "App Settings",
      description: "Configure application-wide settings and preferences",
      icon: SettingsIcon,
      color: "#1976d2",
      path: "/admin/settings/app",
      roles: ["admin"],
    },
    {
      id: "profile",
      title: "My Profile",
      description: "Update your personal information and preferences",
      icon: PersonIcon,
      color: "#388e3c",
      path: "/admin/settings/profile",
      roles: ["admin", "staff", "student"],
    },
    {
      id: "password",
      title: "Change Password",
      description: "Update your account password for security",
      icon: LockIcon,
      color: "#f57c00",
      path: "/admin/settings/password",
      roles: ["admin", "staff", "student"],
    },
    {
      id: "audit",
      title: "Audit Logs",
      description: "View system activity and user actions",
      icon: HistoryIcon,
      color: "#d32f2f",
      path: "/admin/settings/audit",
      roles: ["admin"],
    },
    {
      id: "academic-year",
      title: "Academic Year",
      description: "Manage current academic year settings",
      icon: SchoolIcon,
      color: "#7b1fa2",
      path: "/admin/settings/academic-year",
      roles: ["admin"],
    },
  ];

  const handleCardClick = (path) => {
    navigate(path);
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 3 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h4" gutterBottom>
              {page.title}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {page.description}
            </Typography>
          </Box>

          <Grid container spacing={3}>
            {settingsCards.map((card) => {
              const Icon = card.icon;

              return (
                <Grid item xs={12} sm={6} md={4} key={card.id}>
                  <Card
                    sx={{
                      height: "100%",
                      cursor: "pointer",
                      transition: "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: (theme) => theme.shadows[8],
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => handleCardClick(card.path)}
                      sx={{ height: "100%" }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Stack spacing={2} alignItems="center" textAlign="center">
                          <Box
                            sx={{
                              width: 64,
                              height: 64,
                              borderRadius: 2,
                              bgcolor: `${card.color}15`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Icon
                              sx={{
                                fontSize: 32,
                                color: card.color,
                              }}
                            />
                          </Box>
                          <Box>
                            <Typography variant="h6" gutterBottom>
                              {card.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {card.description}
                            </Typography>
                          </Box>
                        </Stack>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Stack>
      </Box>
    </Container>
  );
};

export default SettingsPage;