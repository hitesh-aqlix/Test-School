import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import FormTextField from "../../components/forms/FormTextField";
import TransportRouteStopsEditor from "../../features/transport/components/TransportRouteStopsEditor";
import {
  clearTransportSelection,
  createTransportRouteRecord,
  fetchTransportRouteById,
  updateTransportRouteRecord,
} from "../../features/transport/transportSlice";
import {
  mapRouteStopsForForm,
  transportBillingCycleOptions,
  transportStatusOptions,
} from "../../features/transport/transportHelpers";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { transportService } from "../../services/transport/transportService";

const buildInitialState = () => ({
  routeName: "",
  routeCode: "",
  academicYear: "",
  startLocationId: "",
  endLocationId: "",
  assignedVehicleId: "",
  assignedDriverId: "",
  distanceKm: "",
  estimatedDurationMinutes: "",
  notes: "",
  status: "active",
  transportFee: {
    feeTypeName: "",
    feeTypeCode: "",
    amount: "",
    billingCycle: "monthly",
    notes: "",
  },
  stops: mapRouteStopsForForm(),
});

const TransportRouteFormPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { routeId } = useParams();
  const isEditing = Boolean(routeId);
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.transport.routes,
  );
  const [locationOptions, setLocationOptions] = useState([]);
  const [vehicleOptions, setVehicleOptions] = useState([]);
  const [driverOptions, setDriverOptions] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [formState, setFormState] = useState(buildInitialState);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [locationsResponse, vehiclesResponse, driversResponse] = await Promise.all([
          transportService.getLocations({
            page: 1,
            limit: 100,
            status: "active",
          }),
          transportService.getVehicles({
            page: 1,
            limit: 100,
            status: "active",
          }),
          transportService.getDrivers({
            page: 1,
            limit: 100,
            status: "active",
          }),
        ]);

        setLocationOptions(locationsResponse.records ?? []);
        setVehicleOptions(vehiclesResponse.records ?? []);
        setDriverOptions(driversResponse.records ?? []);
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    if (isEditing) {
      dispatch(fetchTransportRouteById(routeId));
    }

    return () => {
      dispatch(clearTransportSelection("routes"));
    };
  }, [dispatch, isEditing, routeId]);

  useEffect(() => {
    if (!selectedRecord || !isEditing) {
      return;
    }

    setFormState({
      routeName: selectedRecord.routeName ?? "",
      routeCode: selectedRecord.routeCode ?? "",
      academicYear: selectedRecord.academicYear ?? "",
      startLocationId: selectedRecord.startLocationId ?? "",
      endLocationId: selectedRecord.endLocationId ?? "",
      assignedVehicleId: selectedRecord.assignedVehicleId ?? "",
      assignedDriverId: selectedRecord.assignedDriverId ?? "",
      distanceKm: selectedRecord.distanceKm ?? "",
      estimatedDurationMinutes: selectedRecord.estimatedDurationMinutes ?? "",
      notes: selectedRecord.notes ?? "",
      status: selectedRecord.status ?? "active",
      transportFee: {
        feeTypeName: selectedRecord.transportFee?.feeTypeName ?? "",
        feeTypeCode: selectedRecord.transportFee?.feeTypeCode ?? "",
        amount: selectedRecord.transportFee?.amount ?? "",
        billingCycle: selectedRecord.transportFee?.billingCycle ?? "monthly",
        notes: selectedRecord.transportFee?.notes ?? "",
      },
      stops: mapRouteStopsForForm(selectedRecord.stops),
    });
  }, [isEditing, selectedRecord]);

  const heroTitle = useMemo(
    () => (isEditing ? "Edit Transport Route" : "Create Transport Route"),
    [isEditing],
  );

  const handleChange = (key, value) => {
    setFormState((currentState) => ({
      ...currentState,
      [key]: value,
    }));
  };

  const handleFeeChange = (key, value) => {
    setFormState((currentState) => ({
      ...currentState,
      transportFee: {
        ...currentState.transportFee,
        [key]: value,
      },
    }));
  };

  const validateForm = () => {
    if (!formState.routeName) {
      return "Route name is required.";
    }

    if ((formState.stops ?? []).some((stop) => !stop.locationName && !stop.locationId)) {
      return "Each route stop needs either a saved location or a custom location name.";
    }

    return "";
  };

  const handleSubmit = async () => {
    const nextError = validateForm();

    if (nextError) {
      setFormError(nextError);
      return;
    }

    setFormError("");

    try {
      if (isEditing) {
        await dispatch(
          updateTransportRouteRecord({
            routeId,
            payload: formState,
          }),
        ).unwrap();
      } else {
        await dispatch(createTransportRouteRecord(formState)).unwrap();
      }

      navigate(`${page.basePath}/routes`);
    } catch {
      // The slice exposes the API error.
    }
  };

  if ((isEditing && detailStatus === "loading" && !selectedRecord) || loadingOptions) {
    return <FullScreenLoader message="Loading transport route..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={heroTitle}
        subtitle="Configure route coverage, transport fee defaults, and the assigned fleet before linking students."
        chipLabel={isEditing ? "Update route" : "New route"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {formError ? <Alert severity="warning">{formError}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Route details</Typography>
            <Typography variant="body2" color="text.secondary">
              Define the academic scope, start and end points, and the primary fleet assigned to this route.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Route Name"
              value={formState.routeName}
              onChange={(event) => handleChange("routeName", event.target.value)}
            />
            <FormTextField
              label="Route Code"
              value={formState.routeCode}
              onChange={(event) => handleChange("routeCode", event.target.value)}
            />
            <FormTextField
              label="Academic Year"
              value={formState.academicYear}
              onChange={(event) => handleChange("academicYear", event.target.value)}
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              select
              label="Start Location"
              value={formState.startLocationId}
              onChange={(event) => handleChange("startLocationId", event.target.value)}
            >
              <MenuItem value="">Not linked</MenuItem>
              {locationOptions.map((location) => (
                <MenuItem key={location.id} value={location.id}>
                  {location.locationName}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              select
              label="End Location"
              value={formState.endLocationId}
              onChange={(event) => handleChange("endLocationId", event.target.value)}
            >
              <MenuItem value="">Not linked</MenuItem>
              {locationOptions.map((location) => (
                <MenuItem key={location.id} value={location.id}>
                  {location.locationName}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              select
              label="Status"
              value={formState.status}
              onChange={(event) => handleChange("status", event.target.value)}
            >
              {transportStatusOptions.filter((option) => option.value).map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              select
              label="Assigned Vehicle"
              value={formState.assignedVehicleId}
              onChange={(event) => handleChange("assignedVehicleId", event.target.value)}
            >
              <MenuItem value="">Not assigned</MenuItem>
              {vehicleOptions.map((vehicle) => (
                <MenuItem key={vehicle.id} value={vehicle.id}>
                  {vehicle.vehicleName} | {vehicle.registrationNumber}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              select
              label="Assigned Driver"
              value={formState.assignedDriverId}
              onChange={(event) => handleChange("assignedDriverId", event.target.value)}
            >
              <MenuItem value="">Not assigned</MenuItem>
              {driverOptions.map((driver) => (
                <MenuItem key={driver.id} value={driver.id}>
                  {driver.fullName} | {driver.phoneNumber}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              type="number"
              label="Distance (KM)"
              value={formState.distanceKm}
              onChange={(event) => handleChange("distanceKm", event.target.value)}
            />
            <FormTextField
              type="number"
              label="Estimated Duration (Minutes)"
              value={formState.estimatedDurationMinutes}
              onChange={(event) =>
                handleChange("estimatedDurationMinutes", event.target.value)
              }
            />
            <FormTextField
              label="Notes"
              value={formState.notes}
              onChange={(event) => handleChange("notes", event.target.value)}
            />
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Transport fee defaults</Typography>
            <Typography variant="body2" color="text.secondary">
              Store fee metadata here so student transport assignments can prefill finance-ready fields.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Fee Type Name"
              value={formState.transportFee.feeTypeName}
              onChange={(event) => handleFeeChange("feeTypeName", event.target.value)}
            />
            <FormTextField
              label="Fee Type Code"
              value={formState.transportFee.feeTypeCode}
              onChange={(event) => handleFeeChange("feeTypeCode", event.target.value)}
            />
            <FormTextField
              type="number"
              label="Amount"
              value={formState.transportFee.amount}
              onChange={(event) => handleFeeChange("amount", event.target.value)}
            />
            <FormTextField
              select
              label="Billing Cycle"
              value={formState.transportFee.billingCycle}
              onChange={(event) => handleFeeChange("billingCycle", event.target.value)}
            >
              {transportBillingCycleOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>

          <FormTextField
            label="Fee Notes"
            value={formState.transportFee.notes}
            onChange={(event) => handleFeeChange("notes", event.target.value)}
            multiline
            minRows={3}
          />
        </Stack>
      </Paper>

      <TransportRouteStopsEditor
        stops={formState.stops}
        onChange={(stops) => handleChange("stops", stops)}
        locationOptions={locationOptions}
      />

      <Paper sx={{ p: 2.5, borderRadius: 4 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} justifyContent="flex-end">
          <Button variant="outlined" color="inherit" onClick={() => navigate(`${page.basePath}/routes`)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={mutationStatus === "loading"}
          >
            {mutationStatus === "loading"
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Route"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default TransportRouteFormPage;
