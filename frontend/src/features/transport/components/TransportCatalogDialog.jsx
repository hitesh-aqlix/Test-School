import {
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  FormControlLabel,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import {
  transportStatusOptions,
  vehicleTypeOptions,
} from "../transportHelpers";

const TransportCatalogDialog = ({
  entityKey,
  open,
  onClose,
  onSubmit,
  formState,
  setFormState,
  loading = false,
  isEditing = false,
}) => {
  const handleChange = (key, value) => {
    setFormState((currentState) => ({
      ...currentState,
      [key]: value,
    }));
  };

  const titleByEntity = {
    locations: isEditing ? "Edit Location" : "Add Location",
    vehicles: isEditing ? "Edit Vehicle" : "Add Vehicle",
    drivers: isEditing ? "Edit Driver" : "Add Driver",
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        <Stack spacing={0.5}>
          <Typography variant="h6">{titleByEntity[entityKey]}</Typography>
          <Typography variant="body2" color="text.secondary">
            Maintain reusable transport master data without leaving the current workspace.
          </Typography>
        </Stack>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {entityKey === "locations" ? (
            <>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  label="Location Name"
                  value={formState.locationName}
                  onChange={(event) => handleChange("locationName", event.target.value)}
                />
                <FormTextField
                  label="Location Code"
                  value={formState.locationCode}
                  onChange={(event) => handleChange("locationCode", event.target.value)}
                />
                <FormTextField
                  label="Pickup Point"
                  value={formState.pickupPoint}
                  onChange={(event) => handleChange("pickupPoint", event.target.value)}
                />
              </Stack>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  label="Landmark"
                  value={formState.landmark}
                  onChange={(event) => handleChange("landmark", event.target.value)}
                />
                <FormTextField
                  label="Area"
                  value={formState.area}
                  onChange={(event) => handleChange("area", event.target.value)}
                />
                <FormTextField
                  type="number"
                  label="Distance (KM)"
                  value={formState.distanceKm}
                  onChange={(event) => handleChange("distanceKm", event.target.value)}
                />
              </Stack>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  label="City"
                  value={formState.city}
                  onChange={(event) => handleChange("city", event.target.value)}
                />
                <FormTextField
                  label="State"
                  value={formState.state}
                  onChange={(event) => handleChange("state", event.target.value)}
                />
                <FormTextField
                  label="Country"
                  value={formState.country}
                  onChange={(event) => handleChange("country", event.target.value)}
                />
                <FormTextField
                  label="Pincode"
                  value={formState.pincode}
                  onChange={(event) => handleChange("pincode", event.target.value)}
                />
              </Stack>
            </>
          ) : null}

          {entityKey === "vehicles" ? (
            <>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  label="Vehicle Name"
                  value={formState.vehicleName}
                  onChange={(event) => handleChange("vehicleName", event.target.value)}
                />
                <FormTextField
                  label="Registration Number"
                  value={formState.registrationNumber}
                  onChange={(event) =>
                    handleChange("registrationNumber", event.target.value)
                  }
                />
                <FormTextField
                  select
                  label="Vehicle Type"
                  value={formState.vehicleType}
                  onChange={(event) => handleChange("vehicleType", event.target.value)}
                >
                  {vehicleTypeOptions.filter((option) => option.value).map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </FormTextField>
              </Stack>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  type="number"
                  label="Capacity"
                  value={formState.capacity}
                  onChange={(event) => handleChange("capacity", event.target.value)}
                />
                <FormTextField
                  label="Model"
                  value={formState.model}
                  onChange={(event) => handleChange("model", event.target.value)}
                />
                <FormTextField
                  label="Color"
                  value={formState.color}
                  onChange={(event) => handleChange("color", event.target.value)}
                />
              </Stack>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  label="Attendant Name"
                  value={formState.attendantName}
                  onChange={(event) => handleChange("attendantName", event.target.value)}
                />
                <FormTextField
                  label="Attendant Phone"
                  value={formState.attendantPhone}
                  onChange={(event) => handleChange("attendantPhone", event.target.value)}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={Boolean(formState.gpsEnabled)}
                      onChange={(event) =>
                        handleChange("gpsEnabled", event.target.checked)
                      }
                    />
                  }
                  label="GPS Enabled"
                />
              </Stack>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  type="date"
                  label="Insurance Expiry"
                  value={formState.insuranceExpiry}
                  onChange={(event) =>
                    handleChange("insuranceExpiry", event.target.value)
                  }
                  InputLabelProps={{ shrink: true }}
                />
                <FormTextField
                  type="date"
                  label="Permit Expiry"
                  value={formState.permitExpiry}
                  onChange={(event) => handleChange("permitExpiry", event.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
                <FormTextField
                  type="date"
                  label="Fitness Expiry"
                  value={formState.fitnessExpiry}
                  onChange={(event) => handleChange("fitnessExpiry", event.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Stack>
            </>
          ) : null}

          {entityKey === "drivers" ? (
            <>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  label="Driver Name"
                  value={formState.fullName}
                  onChange={(event) => handleChange("fullName", event.target.value)}
                />
                <FormTextField
                  label="Phone Number"
                  value={formState.phoneNumber}
                  onChange={(event) => handleChange("phoneNumber", event.target.value)}
                />
                <FormTextField
                  label="Alternate Phone"
                  value={formState.alternatePhoneNumber}
                  onChange={(event) =>
                    handleChange("alternatePhoneNumber", event.target.value)
                  }
                />
              </Stack>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  label="Email"
                  value={formState.email}
                  onChange={(event) => handleChange("email", event.target.value)}
                />
                <FormTextField
                  label="License Number"
                  value={formState.licenseNumber}
                  onChange={(event) => handleChange("licenseNumber", event.target.value)}
                />
                <FormTextField
                  type="date"
                  label="License Expiry"
                  value={formState.licenseExpiry}
                  onChange={(event) => handleChange("licenseExpiry", event.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Stack>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
                <FormTextField
                  type="number"
                  label="Experience Years"
                  value={formState.experienceYears}
                  onChange={(event) =>
                    handleChange("experienceYears", event.target.value)
                  }
                />
                <FormTextField
                  label="Emergency Contact Name"
                  value={formState.emergencyContactName}
                  onChange={(event) =>
                    handleChange("emergencyContactName", event.target.value)
                  }
                />
                <FormTextField
                  label="Emergency Contact Phone"
                  value={formState.emergencyContactPhone}
                  onChange={(event) =>
                    handleChange("emergencyContactPhone", event.target.value)
                  }
                />
              </Stack>
              <FormTextField
                label="Address"
                value={formState.address}
                onChange={(event) => handleChange("address", event.target.value)}
                multiline
                minRows={3}
              />
            </>
          ) : null}

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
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
            <FormTextField
              label="Notes"
              value={formState.notes}
              onChange={(event) => handleChange("notes", event.target.value)}
            />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={onSubmit} disabled={loading}>
          {loading ? "Saving..." : isEditing ? "Save Changes" : "Create"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TransportCatalogDialog;
