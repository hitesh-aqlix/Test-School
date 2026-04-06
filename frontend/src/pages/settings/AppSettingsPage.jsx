import React, { useEffect, useState } from "react";
import {
  Container,
  Box,
  Stack,
  Typography,
  Card,
  CardContent,
  TextField,
  Switch,
  FormControlLabel,
  Button,
  Alert,
  Grid,
  MenuItem,
  Divider,
} from "@mui/material";
import { LoadingButton } from "@mui/lab";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { fetchAppSettings, updateAppSettings } from "../../features/settings/settingsSlice";

const AppSettingsPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { settings, status, error } = useAppSelector((state) => state.settings.appSettings);

  const [formData, setFormData] = useState({
    timezone: "UTC",
    dateFormat: "DD/MM/YYYY",
    currency: "INR",
    language: "en",
    theme: "light",
    notifications: {
      emailEnabled: true,
      smsEnabled: false,
      pushEnabled: true,
    },
    security: {
      passwordMinLength: 8,
      sessionTimeout: 480,
      maxLoginAttempts: 5,
    },
    features: {
      attendanceAutoMark: false,
      feeAutoCalculation: true,
      examResultAutoPublish: false,
    },
  });

  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    dispatch(fetchAppSettings());
  }, [dispatch]);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setHasChanges(true);
  };

  const handleNestedChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      await dispatch(updateAppSettings(formData)).unwrap();
      setHasChanges(false);
    } catch (error) {
      // Error is handled by the slice
    }
  };

  const handleReset = () => {
    if (settings) {
      setFormData(settings);
      setHasChanges(false);
    }
  };

  if (status === "loading" && !settings) {
    return <FullScreenLoader message="Loading app settings..." />;
  }

  return (
    <Container maxWidth="md">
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

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Typography variant="h6">General Settings</Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Timezone"
                      value={formData.timezone}
                      onChange={(e) => handleInputChange("timezone", e.target.value)}
                      placeholder="UTC"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      select
                      label="Date Format"
                      value={formData.dateFormat}
                      onChange={(e) => handleInputChange("dateFormat", e.target.value)}
                    >
                      <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                      <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                      <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Currency"
                      value={formData.currency}
                      onChange={(e) => handleInputChange("currency", e.target.value)}
                      placeholder="INR"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Language"
                      value={formData.language}
                      onChange={(e) => handleInputChange("language", e.target.value)}
                      placeholder="en"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      select
                      label="Theme"
                      value={formData.theme}
                      onChange={(e) => handleInputChange("theme", e.target.value)}
                    >
                      <MenuItem value="light">Light</MenuItem>
                      <MenuItem value="dark">Dark</MenuItem>
                      <MenuItem value="auto">Auto</MenuItem>
                    </TextField>
                  </Grid>
                </Grid>

                <Divider />

                <Typography variant="h6">Notifications</Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.notifications.emailEnabled}
                          onChange={(e) =>
                            handleNestedChange("notifications", "emailEnabled", e.target.checked)
                          }
                        />
                      }
                      label="Email Notifications"
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.notifications.smsEnabled}
                          onChange={(e) =>
                            handleNestedChange("notifications", "smsEnabled", e.target.checked)
                          }
                        />
                      }
                      label="SMS Notifications"
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.notifications.pushEnabled}
                          onChange={(e) =>
                            handleNestedChange("notifications", "pushEnabled", e.target.checked)
                          }
                        />
                      }
                      label="Push Notifications"
                    />
                  </Grid>
                </Grid>

                <Divider />

                <Typography variant="h6">Security Settings</Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Min Password Length"
                      value={formData.security.passwordMinLength}
                      onChange={(e) =>
                        handleNestedChange("security", "passwordMinLength", parseInt(e.target.value))
                      }
                      inputProps={{ min: 6, max: 128 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Session Timeout (minutes)"
                      value={formData.security.sessionTimeout}
                      onChange={(e) =>
                        handleNestedChange("security", "sessionTimeout", parseInt(e.target.value))
                      }
                      inputProps={{ min: 15, max: 1440 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Max Login Attempts"
                      value={formData.security.maxLoginAttempts}
                      onChange={(e) =>
                        handleNestedChange("security", "maxLoginAttempts", parseInt(e.target.value))
                      }
                      inputProps={{ min: 3, max: 10 }}
                    />
                  </Grid>
                </Grid>

                <Divider />

                <Typography variant="h6">Feature Toggles</Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.features.attendanceAutoMark}
                          onChange={(e) =>
                            handleNestedChange("features", "attendanceAutoMark", e.target.checked)
                          }
                        />
                      }
                      label="Auto-mark Attendance"
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.features.feeAutoCalculation}
                          onChange={(e) =>
                            handleNestedChange("features", "feeAutoCalculation", e.target.checked)
                          }
                        />
                      }
                      label="Auto-calculate Fees"
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.features.examResultAutoPublish}
                          onChange={(e) =>
                            handleNestedChange("features", "examResultAutoPublish", e.target.checked)
                          }
                        />
                      }
                      label="Auto-publish Results"
                    />
                  </Grid>
                </Grid>

                <Box sx={{ display: "flex", gap: 2, pt: 2 }}>
                  <LoadingButton
                    variant="contained"
                    onClick={handleSave}
                    loading={status === "loading"}
                    disabled={!hasChanges}
                  >
                    Save Changes
                  </LoadingButton>
                  <Button
                    variant="outlined"
                    onClick={handleReset}
                    disabled={!hasChanges}
                  >
                    Reset
                  </Button>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Container>
  );
};

export default AppSettingsPage;