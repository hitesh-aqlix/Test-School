import React, { useEffect, useState } from "react";
import {
  Container,
  Box,
  Stack,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Alert,
  Grid,
  Avatar,
  Divider,
} from "@mui/material";
import { LoadingButton } from "@mui/lab";
import PersonIcon from "@mui/icons-material/Person";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { fetchProfile, updateProfile } from "../../features/settings/settingsSlice";
import useAuth from "../../hooks/useAuth";

const ProfilePage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { profile, status, error } = useAppSelector((state) => state.settings.userProfile);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    avatarUrl: "",
    admissionNumber: "",
    employeeId: "",
    className: "",
    section: "",
    guardianName: "",
  });

  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile?.profile) {
      setFormData(profile.profile);
    }
  }, [profile]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      await dispatch(updateProfile(formData)).unwrap();
      setHasChanges(false);
    } catch (error) {
      // Error is handled by the slice
    }
  };

  const handleReset = () => {
    if (profile?.profile) {
      setFormData(profile.profile);
      setHasChanges(false);
    }
  };

  if (status === "loading" && !profile) {
    return <FullScreenLoader message="Loading profile..." />;
  }

  const getInitials = () => {
    const first = formData.firstName?.charAt(0) || "";
    const last = formData.lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U";
  };

  const getRoleDisplayName = (role) => {
    switch (role) {
      case "admin":
        return "Administrator";
      case "staff":
        return "Staff Member";
      case "student":
        return "Student";
      default:
        return role;
    }
  };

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

          {/* Profile Header */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" spacing={3} alignItems="center">
                <Avatar
                  sx={{ width: 80, height: 80, bgcolor: "primary.main" }}
                  src={formData.avatarUrl}
                >
                  {formData.avatarUrl ? null : <PersonIcon sx={{ fontSize: 40 }} />}
                </Avatar>
                <Box>
                  <Typography variant="h5">
                    {formData.firstName && formData.lastName
                      ? `${formData.firstName} ${formData.lastName}`
                      : user?.email}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {getRoleDisplayName(user?.role)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user?.email}
                  </Typography>
                  {profile?.lastLoginAt && (
                    <Typography variant="body2" color="text.secondary">
                      Last login: {new Date(profile.lastLoginAt).toLocaleString()}
                    </Typography>
                  )}
                </Box>
              </Stack>
            </CardContent>
          </Card>

          {/* Profile Form */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Typography variant="h6">Personal Information</Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="First Name"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange("firstName", e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={formData.lastName}
                      onChange={(e) => handleInputChange("lastName", e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Phone Number"
                      value={formData.phoneNumber}
                      onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                      placeholder="+1234567890"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Avatar URL"
                      value={formData.avatarUrl}
                      onChange={(e) => handleInputChange("avatarUrl", e.target.value)}
                      placeholder="https://example.com/avatar.jpg"
                    />
                  </Grid>
                </Grid>

                {/* Role-specific fields */}
                {user?.role === "student" && (
                  <>
                    <Divider />
                    <Typography variant="h6">Academic Information</Typography>
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Admission Number"
                          value={formData.admissionNumber}
                          onChange={(e) => handleInputChange("admissionNumber", e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Class"
                          value={formData.className}
                          onChange={(e) => handleInputChange("className", e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Section"
                          value={formData.section}
                          onChange={(e) => handleInputChange("section", e.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Guardian Name"
                          value={formData.guardianName}
                          onChange={(e) => handleInputChange("guardianName", e.target.value)}
                        />
                      </Grid>
                    </Grid>
                  </>
                )}

                {user?.role === "staff" && (
                  <>
                    <Divider />
                    <Typography variant="h6">Employment Information</Typography>
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Employee ID"
                          value={formData.employeeId}
                          onChange={(e) => handleInputChange("employeeId", e.target.value)}
                        />
                      </Grid>
                    </Grid>
                  </>
                )}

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

export default ProfilePage;