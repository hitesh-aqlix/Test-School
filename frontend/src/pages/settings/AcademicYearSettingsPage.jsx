import React, { useEffect, useState } from "react";
import {
  Container,
  Box,
  Stack,
  Typography,
  Card,
  CardContent,
  Button,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { LoadingButton } from "@mui/lab";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { fetchCurrentAcademicYear, setCurrentAcademicYear } from "../../features/settings/settingsSlice";
import { fetchMasterRecords, selectMasterSetupBucket } from "../../features/masterSetup/masterSetupSlice";

const AcademicYearSettingsPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { currentAcademicYear, status: currentYearStatus, error: currentYearError } = useAppSelector(
    (state) => state.settings.academicYear
  );
  const academicYearsBucket = useAppSelector((state) => selectMasterSetupBucket(state, "academicYears"));
  const { list: academicYears, listStatus: academicYearsStatus } = academicYearsBucket;

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    selectedYear: null,
  });

  useEffect(() => {
    dispatch(fetchCurrentAcademicYear());
    dispatch(fetchMasterRecords("academicYears"));
  }, [dispatch]);

  const handleSetCurrentYear = (year) => {
    setConfirmDialog({
      open: true,
      selectedYear: year,
    });
  };

  const handleConfirmSetCurrentYear = async () => {
    try {
      await dispatch(setCurrentAcademicYear(confirmDialog.selectedYear._id)).unwrap();
      setConfirmDialog({ open: false, selectedYear: null });
    } catch (error) {
      // Error is handled by the slice
    }
  };

  const handleCancelSetCurrentYear = () => {
    setConfirmDialog({ open: false, selectedYear: null });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const isCurrentYear = (year) => {
    return currentAcademicYear?._id === year._id;
  };

  if ((currentYearStatus === "loading" || academicYearsStatus === "loading") && !currentAcademicYear) {
    return <FullScreenLoader message="Loading academic year settings..." />;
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

          {(currentYearError) && (
            <Alert severity="error">
              {currentYearError}
            </Alert>
          )}

          {/* Current Academic Year */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Typography variant="h6">Current Academic Year</Typography>

                {currentAcademicYear ? (
                  <Box>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <CheckCircleIcon color="success" />
                      <Box>
                        <Typography variant="h6" color="success.main">
                          {currentAcademicYear.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(currentAcademicYear.metadata?.startDate)} - {" "}
                          {formatDate(currentAcademicYear.metadata?.endDate)}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                ) : (
                  <Alert severity="warning">
                    No current academic year is set. Please select one from the list below.
                  </Alert>
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Available Academic Years */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Typography variant="h6">Available Academic Years</Typography>

                {academicYears?.length > 0 ? (
                  <List>
                    {academicYears.map((year) => (
                      <ListItem key={year._id} divider>
                        <ListItemText
                          primary={
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Typography variant="subtitle1">
                                {year.name}
                              </Typography>
                              {isCurrentYear(year) && (
                                <Chip
                                  label="Current"
                                  color="success"
                                  size="small"
                                  icon={<CheckCircleIcon />}
                                />
                              )}
                            </Stack>
                          }
                          secondary={
                            <Typography variant="body2" color="text.secondary">
                              {formatDate(year.metadata?.startDate)} - {" "}
                              {formatDate(year.metadata?.endDate)}
                            </Typography>
                          }
                        />
                        <ListItemSecondaryAction>
                          {!isCurrentYear(year) && (
                            <Button
                              variant="outlined"
                              size="small"
                              onClick={() => handleSetCurrentYear(year)}
                              disabled={currentYearStatus === "loading"}
                            >
                              Set as Current
                            </Button>
                          )}
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Alert severity="info">
                    No academic years found. Please create academic years in Master Setup first.
                  </Alert>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog.open}
        onClose={handleCancelSetCurrentYear}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Confirm Academic Year Change</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography>
              Are you sure you want to set the following academic year as current?
            </Typography>
            {confirmDialog.selectedYear && (
              <Box sx={{ p: 2, bgcolor: "background.paper", borderRadius: 1 }}>
                <Typography variant="h6">
                  {confirmDialog.selectedYear.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatDate(confirmDialog.selectedYear.metadata?.startDate)} - {" "}
                  {formatDate(confirmDialog.selectedYear.metadata?.endDate)}
                </Typography>
              </Box>
            )}
            <Alert severity="warning">
              This will affect all academic year-dependent features across the system.
            </Alert>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelSetCurrentYear}>Cancel</Button>
          <LoadingButton
            onClick={handleConfirmSetCurrentYear}
            variant="contained"
            loading={currentYearStatus === "loading"}
          >
            Confirm
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AcademicYearSettingsPage;