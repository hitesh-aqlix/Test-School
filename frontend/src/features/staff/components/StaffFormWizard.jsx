import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import {
  Box,
  Button,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import {
  employmentTypeOptions,
  recordStatusOptions,
} from "../staffHelpers";

const steps = [
  "Basic & Employment",
  "Contact & Emergency",
  "Qualifications & Banking",
];

const StaffFormWizard = ({
  values,
  errors,
  activeStep,
  isSubmitting,
  isEditMode,
  onFieldChange,
  onQualificationChange,
  onAddQualification,
  onRemoveQualification,
  onNext,
  onBack,
  onCancel,
  onSubmit,
}) => {
  const errorText = (key) => errors[key] ?? " ";

  return (
    <Paper sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 5 }}>
      <Stack spacing={3}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {activeStep === 0 ? (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="First name"
                value={values.basicProfile.firstName}
                onChange={(event) =>
                  onFieldChange("basicProfile.firstName", event.target.value)
                }
                error={Boolean(errors["basicProfile.firstName"])}
                helperText={errorText("basicProfile.firstName")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Middle name"
                value={values.basicProfile.middleName}
                onChange={(event) =>
                  onFieldChange("basicProfile.middleName", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Last name"
                value={values.basicProfile.lastName}
                onChange={(event) =>
                  onFieldChange("basicProfile.lastName", event.target.value)
                }
                error={Boolean(errors["basicProfile.lastName"])}
                helperText={errorText("basicProfile.lastName")}
              />
            </Grid>
            <Grid item xs={12}>
              <FormTextField
                label="Photo URL"
                value={values.basicProfile.photoUrl}
                onChange={(event) =>
                  onFieldChange("basicProfile.photoUrl", event.target.value)
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Employee code"
                value={values.employmentInfo.employeeCode}
                onChange={(event) =>
                  onFieldChange("employmentInfo.employeeCode", event.target.value)
                }
                error={Boolean(errors["employmentInfo.employeeCode"])}
                helperText={errorText("employmentInfo.employeeCode")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Department"
                value={values.employmentInfo.department}
                onChange={(event) =>
                  onFieldChange("employmentInfo.department", event.target.value)
                }
                error={Boolean(errors["employmentInfo.department"])}
                helperText={errorText("employmentInfo.department")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Designation"
                value={values.employmentInfo.designation}
                onChange={(event) =>
                  onFieldChange("employmentInfo.designation", event.target.value)
                }
                error={Boolean(errors["employmentInfo.designation"])}
                helperText={errorText("employmentInfo.designation")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                type="date"
                label="Joining date"
                value={values.employmentInfo.joiningDate}
                onChange={(event) =>
                  onFieldChange("employmentInfo.joiningDate", event.target.value)
                }
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors["employmentInfo.joiningDate"])}
                helperText={errorText("employmentInfo.joiningDate")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                select
                label="Employment type"
                value={values.employmentInfo.employmentType}
                onChange={(event) =>
                  onFieldChange("employmentInfo.employmentType", event.target.value)
                }
              >
                {employmentTypeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                select
                label="Record status"
                value={values.status}
                onChange={(event) => onFieldChange("status", event.target.value)}
              >
                {recordStatusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Grid>
          </Grid>
        ) : null}

        {activeStep === 1 ? (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Email"
                value={values.contactInfo.email}
                onChange={(event) =>
                  onFieldChange("contactInfo.email", event.target.value)
                }
                error={Boolean(errors["contactInfo.email"])}
                helperText={errorText("contactInfo.email")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Phone number"
                value={values.contactInfo.phoneNumber}
                onChange={(event) =>
                  onFieldChange("contactInfo.phoneNumber", event.target.value)
                }
                error={Boolean(errors["contactInfo.phoneNumber"])}
                helperText={errorText("contactInfo.phoneNumber")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Alternative phone"
                value={values.contactInfo.alternativePhoneNumber}
                onChange={(event) =>
                  onFieldChange(
                    "contactInfo.alternativePhoneNumber",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12}>
              <FormTextField
                label="Address"
                value={values.contactInfo.address}
                onChange={(event) =>
                  onFieldChange("contactInfo.address", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="City"
                value={values.contactInfo.city}
                onChange={(event) =>
                  onFieldChange("contactInfo.city", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="State"
                value={values.contactInfo.state}
                onChange={(event) =>
                  onFieldChange("contactInfo.state", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Postal code"
                value={values.contactInfo.postalCode}
                onChange={(event) =>
                  onFieldChange("contactInfo.postalCode", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Country"
                value={values.contactInfo.country}
                onChange={(event) =>
                  onFieldChange("contactInfo.country", event.target.value)
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6">Emergency contact</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Contact name"
                value={values.emergencyInfo.contactName}
                onChange={(event) =>
                  onFieldChange("emergencyInfo.contactName", event.target.value)
                }
                error={Boolean(errors["emergencyInfo.contactName"])}
                helperText={errorText("emergencyInfo.contactName")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Relation"
                value={values.emergencyInfo.relation}
                onChange={(event) =>
                  onFieldChange("emergencyInfo.relation", event.target.value)
                }
                error={Boolean(errors["emergencyInfo.relation"])}
                helperText={errorText("emergencyInfo.relation")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Phone number"
                value={values.emergencyInfo.phoneNumber}
                onChange={(event) =>
                  onFieldChange("emergencyInfo.phoneNumber", event.target.value)
                }
                error={Boolean(errors["emergencyInfo.phoneNumber"])}
                helperText={errorText("emergencyInfo.phoneNumber")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Alternative phone"
                value={values.emergencyInfo.alternativePhoneNumber}
                onChange={(event) =>
                  onFieldChange(
                    "emergencyInfo.alternativePhoneNumber",
                    event.target.value,
                  )
                }
              />
            </Grid>
          </Grid>
        ) : null}

        {activeStep === 2 ? (
          <Stack spacing={3}>
            <Stack spacing={2}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", md: "center" }}
              >
                <div>
                  <Typography variant="h6">Qualifications</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Track academic and professional qualifications for the staff profile.
                  </Typography>
                </div>
                <Button
                  variant="outlined"
                  startIcon={<AddRoundedIcon />}
                  onClick={onAddQualification}
                >
                  Add qualification
                </Button>
              </Stack>

              {values.qualifications.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No qualification entries added yet.
                </Typography>
              ) : null}

              {values.qualifications.map((qualification, index) => (
                <Box
                  key={`${qualification.qualification}-${index}`}
                  sx={{
                    p: 2,
                    borderRadius: 4,
                    border: "1px solid rgba(15, 23, 42, 0.08)",
                  }}
                >
                  <Stack spacing={2}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Typography variant="subtitle1">
                        Qualification {index + 1}
                      </Typography>
                      <IconButton
                        color="error"
                        onClick={() => onRemoveQualification(index)}
                      >
                        <DeleteOutlineRoundedIcon />
                      </IconButton>
                    </Stack>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="Qualification"
                          value={qualification.qualification}
                          onChange={(event) =>
                            onQualificationChange(
                              index,
                              "qualification",
                              event.target.value,
                            )
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="Specialization"
                          value={qualification.specialization}
                          onChange={(event) =>
                            onQualificationChange(
                              index,
                              "specialization",
                              event.target.value,
                            )
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="Institution"
                          value={qualification.institution}
                          onChange={(event) =>
                            onQualificationChange(
                              index,
                              "institution",
                              event.target.value,
                            )
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="Year of passing"
                          value={qualification.yearOfPassing}
                          onChange={(event) =>
                            onQualificationChange(
                              index,
                              "yearOfPassing",
                              event.target.value,
                            )
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="Score / Grade"
                          value={qualification.score}
                          onChange={(event) =>
                            onQualificationChange(
                              index,
                              "score",
                              event.target.value,
                            )
                          }
                        />
                      </Grid>
                    </Grid>
                  </Stack>
                </Box>
              ))}
            </Stack>

            <Divider />

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="h6">Bank metadata</Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Bank name"
                  value={values.bankInfo.bankName}
                  onChange={(event) =>
                    onFieldChange("bankInfo.bankName", event.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Account holder name"
                  value={values.bankInfo.accountHolderName}
                  onChange={(event) =>
                    onFieldChange(
                      "bankInfo.accountHolderName",
                      event.target.value,
                    )
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Account number metadata"
                  value={values.bankInfo.accountNumberMasked}
                  onChange={(event) =>
                    onFieldChange(
                      "bankInfo.accountNumberMasked",
                      event.target.value,
                    )
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="IFSC code"
                  value={values.bankInfo.ifscCode}
                  onChange={(event) =>
                    onFieldChange("bankInfo.ifscCode", event.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Branch name"
                  value={values.bankInfo.branchName}
                  onChange={(event) =>
                    onFieldChange("bankInfo.branchName", event.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="UPI ID"
                  value={values.bankInfo.upiId}
                  onChange={(event) =>
                    onFieldChange("bankInfo.upiId", event.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <FormTextField
                  multiline
                  minRows={3}
                  label="Notes"
                  value={values.notes}
                  onChange={(event) => onFieldChange("notes", event.target.value)}
                />
              </Grid>
            </Grid>
          </Stack>
        ) : null}

        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={1.5}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={1.5}>
            <Button variant="text" onClick={onCancel}>
              Cancel
            </Button>
            {activeStep > 0 ? (
              <Button variant="outlined" onClick={onBack}>
                Back
              </Button>
            ) : null}
          </Stack>

          {activeStep === steps.length - 1 ? (
            <Button variant="contained" onClick={onSubmit} disabled={isSubmitting}>
              {isSubmitting
                ? isEditMode
                  ? "Saving..."
                  : "Submitting..."
                : isEditMode
                  ? "Save staff"
                  : "Create staff"}
            </Button>
          ) : (
            <Button variant="contained" onClick={onNext}>
              Continue
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
};

export default StaffFormWizard;
