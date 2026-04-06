import { Button, Grid, MenuItem, Paper, Stack, Typography } from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import LogoUploadField from "./LogoUploadField";
import { schoolProfileStatusOptions } from "../schoolProfileHelpers";

const SectionCard = ({ title, subtitle, children }) => (
  <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 5 }}>
    <Stack spacing={2.5}>
      <Stack spacing={0.5}>
        <Typography variant="h6">{title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </Stack>
      {children}
    </Stack>
  </Paper>
);

const SchoolProfileFormSections = ({
  values,
  errors,
  isSubmitting,
  isEditMode,
  onFieldChange,
  onCancel,
  onSubmit,
}) => {
  const errorText = (key) => errors[key] ?? " ";

  return (
    <Stack spacing={3}>
      <SectionCard
        title="Brand and Identity"
        subtitle="Configure the core identity used across the ERP, documents, and communication templates."
      >
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <LogoUploadField
              value={values.logo}
              error={errors.logo}
              onChange={(value) => onFieldChange("logo", value)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="School name"
              value={values.schoolName}
              onChange={(event) => onFieldChange("schoolName", event.target.value)}
              error={Boolean(errors.schoolName)}
              helperText={errorText("schoolName")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="School code"
              value={values.schoolCode}
              onChange={(event) => onFieldChange("schoolCode", event.target.value)}
              error={Boolean(errors.schoolCode)}
              helperText={errorText("schoolCode")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              select
              label="Status"
              value={values.status}
              onChange={(event) => onFieldChange("status", event.target.value)}
            >
              {schoolProfileStatusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              label="Affiliation number"
              value={values.affiliationNumber}
              onChange={(event) =>
                onFieldChange("affiliationNumber", event.target.value)
              }
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              label="Registration number"
              value={values.registrationNumber}
              onChange={(event) =>
                onFieldChange("registrationNumber", event.target.value)
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title="Contact and Location"
        subtitle="Primary communication channels and mailing address for the school profile."
      >
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="School email"
              value={values.email}
              onChange={(event) => onFieldChange("email", event.target.value)}
              error={Boolean(errors.email)}
              helperText={errorText("email")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="Phone"
              value={values.phone}
              onChange={(event) => onFieldChange("phone", event.target.value)}
              error={Boolean(errors.phone)}
              helperText={errorText("phone")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              label="Alternate phone"
              value={values.alternatePhone}
              onChange={(event) =>
                onFieldChange("alternatePhone", event.target.value)
              }
            />
          </Grid>
          <Grid item xs={12}>
            <FormTextField
              required
              label="Address"
              value={values.address}
              onChange={(event) => onFieldChange("address", event.target.value)}
              error={Boolean(errors.address)}
              helperText={errorText("address")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="City"
              value={values.city}
              onChange={(event) => onFieldChange("city", event.target.value)}
              error={Boolean(errors.city)}
              helperText={errorText("city")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="State"
              value={values.state}
              onChange={(event) => onFieldChange("state", event.target.value)}
              error={Boolean(errors.state)}
              helperText={errorText("state")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="Country"
              value={values.country}
              onChange={(event) => onFieldChange("country", event.target.value)}
              error={Boolean(errors.country)}
              helperText={errorText("country")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="Pincode"
              value={values.pincode}
              onChange={(event) => onFieldChange("pincode", event.target.value)}
              error={Boolean(errors.pincode)}
              helperText={errorText("pincode")}
            />
          </Grid>
          <Grid item xs={12}>
            <FormTextField
              label="Website"
              placeholder="https://school.example.com"
              value={values.website}
              onChange={(event) => onFieldChange("website", event.target.value)}
              error={Boolean(errors.website)}
              helperText={errorText("website")}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title="Management and Academic Year"
        subtitle="Administrative contact ownership and the active academic year window."
      >
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="Management contact name"
              value={values.managementContactName}
              onChange={(event) =>
                onFieldChange("managementContactName", event.target.value)
              }
              error={Boolean(errors.managementContactName)}
              helperText={errorText("managementContactName")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              label="Management contact phone"
              value={values.managementContactPhone}
              onChange={(event) =>
                onFieldChange("managementContactPhone", event.target.value)
              }
              error={Boolean(errors.managementContactPhone)}
              helperText={errorText("managementContactPhone")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              type="date"
              label="Academic year start"
              value={values.academicYearStart}
              onChange={(event) =>
                onFieldChange("academicYearStart", event.target.value)
              }
              InputLabelProps={{ shrink: true }}
              error={Boolean(errors.academicYearStart)}
              helperText={errorText("academicYearStart")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormTextField
              required
              type="date"
              label="Academic year end"
              value={values.academicYearEnd}
              onChange={(event) =>
                onFieldChange("academicYearEnd", event.target.value)
              }
              InputLabelProps={{ shrink: true }}
              error={Boolean(errors.academicYearEnd)}
              helperText={errorText("academicYearEnd")}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 5 }}>
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={1.5}
          justifyContent="space-between"
        >
          <Button variant="text" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="contained" onClick={onSubmit} disabled={isSubmitting}>
            {isSubmitting
              ? isEditMode
                ? "Saving..."
                : "Creating..."
              : isEditMode
                ? "Save school profile"
                : "Create school profile"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default SchoolProfileFormSections;
