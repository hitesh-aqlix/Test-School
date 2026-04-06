import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import {
  Box,
  Button,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Switch,
  Typography,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import {
  genderOptions,
  recordStatusOptions,
  studentStatusOptions,
} from "../studentHelpers";

const steps = [
  "Basic & Academic",
  "Guardians & Contacts",
  "Medical & Documents",
];

const StudentFormWizard = ({
  values,
  errors,
  activeStep,
  isSubmitting,
  isEditMode,
  onFieldChange,
  onDocumentChange,
  onAddDocument,
  onRemoveDocument,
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
            <Grid item xs={12} md={6}>
              <FormTextField
                select
                label="Gender"
                value={values.basicProfile.gender}
                onChange={(event) =>
                  onFieldChange("basicProfile.gender", event.target.value)
                }
              >
                {genderOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                type="date"
                label="Date of birth"
                value={values.basicProfile.dateOfBirth}
                onChange={(event) =>
                  onFieldChange("basicProfile.dateOfBirth", event.target.value)
                }
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors["basicProfile.dateOfBirth"])}
                helperText={errorText("basicProfile.dateOfBirth")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Blood group"
                value={values.basicProfile.bloodGroup}
                onChange={(event) =>
                  onFieldChange("basicProfile.bloodGroup", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Nationality"
                value={values.basicProfile.nationality}
                onChange={(event) =>
                  onFieldChange("basicProfile.nationality", event.target.value)
                }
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
                label="Admission number"
                value={values.academicInfo.admissionNumber}
                onChange={(event) =>
                  onFieldChange(
                    "academicInfo.admissionNumber",
                    event.target.value,
                  )
                }
                error={Boolean(errors["academicInfo.admissionNumber"])}
                helperText={errorText("academicInfo.admissionNumber")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Roll number"
                value={values.academicInfo.rollNumber}
                onChange={(event) =>
                  onFieldChange("academicInfo.rollNumber", event.target.value)
                }
                error={Boolean(errors["academicInfo.rollNumber"])}
                helperText={errorText("academicInfo.rollNumber")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                type="date"
                label="Admission date"
                value={values.academicInfo.admissionDate}
                onChange={(event) =>
                  onFieldChange(
                    "academicInfo.admissionDate",
                    event.target.value,
                  )
                }
                InputLabelProps={{ shrink: true }}
                error={Boolean(errors["academicInfo.admissionDate"])}
                helperText={errorText("academicInfo.admissionDate")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Academic year"
                value={values.academicInfo.academicYear}
                onChange={(event) =>
                  onFieldChange("academicInfo.academicYear", event.target.value)
                }
                error={Boolean(errors["academicInfo.academicYear"])}
                helperText={errorText("academicInfo.academicYear")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Class"
                value={values.academicInfo.className}
                onChange={(event) =>
                  onFieldChange("academicInfo.className", event.target.value)
                }
                error={Boolean(errors["academicInfo.className"])}
                helperText={errorText("academicInfo.className")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Section"
                value={values.academicInfo.section}
                onChange={(event) =>
                  onFieldChange("academicInfo.section", event.target.value)
                }
                error={Boolean(errors["academicInfo.section"])}
                helperText={errorText("academicInfo.section")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="House"
                value={values.academicInfo.house}
                onChange={(event) =>
                  onFieldChange("academicInfo.house", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Stream"
                value={values.academicInfo.stream}
                onChange={(event) =>
                  onFieldChange("academicInfo.stream", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Transport route"
                value={values.academicInfo.transportRoute}
                onChange={(event) =>
                  onFieldChange("academicInfo.transportRoute", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Previous school"
                value={values.academicInfo.previousSchool}
                onChange={(event) =>
                  onFieldChange("academicInfo.previousSchool", event.target.value)
                }
              />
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
            <Grid item xs={12} md={6}>
              <FormTextField
                select
                label="Student status"
                value={values.studentStatus}
                onChange={(event) =>
                  onFieldChange("studentStatus", event.target.value)
                }
              >
                {studentStatusOptions.map((option) => (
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
            <Grid item xs={12}>
              <Typography variant="h6">Primary guardian</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Relation"
                value={values.guardianInfo.primaryGuardian.relation}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.primaryGuardian.relation",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="First name"
                value={values.guardianInfo.primaryGuardian.firstName}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.primaryGuardian.firstName",
                    event.target.value,
                  )
                }
                error={Boolean(errors["guardianInfo.primaryGuardian.firstName"])}
                helperText={errorText("guardianInfo.primaryGuardian.firstName")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Last name"
                value={values.guardianInfo.primaryGuardian.lastName}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.primaryGuardian.lastName",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Phone number"
                value={values.guardianInfo.primaryGuardian.phoneNumber}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.primaryGuardian.phoneNumber",
                    event.target.value,
                  )
                }
                error={Boolean(errors["guardianInfo.primaryGuardian.phoneNumber"])}
                helperText={errorText("guardianInfo.primaryGuardian.phoneNumber")}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Email"
                value={values.guardianInfo.primaryGuardian.email}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.primaryGuardian.email",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Alternative phone"
                value={values.guardianInfo.primaryGuardian.alternativePhoneNumber}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.primaryGuardian.alternativePhoneNumber",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Occupation"
                value={values.guardianInfo.primaryGuardian.occupation}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.primaryGuardian.occupation",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Address"
                value={values.guardianInfo.primaryGuardian.address}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.primaryGuardian.address",
                    event.target.value,
                  )
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6">Secondary guardian</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Relation"
                value={values.guardianInfo.secondaryGuardian.relation}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.secondaryGuardian.relation",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="First name"
                value={values.guardianInfo.secondaryGuardian.firstName}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.secondaryGuardian.firstName",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Last name"
                value={values.guardianInfo.secondaryGuardian.lastName}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.secondaryGuardian.lastName",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Phone number"
                value={values.guardianInfo.secondaryGuardian.phoneNumber}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.secondaryGuardian.phoneNumber",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Alternative phone"
                value={values.guardianInfo.secondaryGuardian.alternativePhoneNumber}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.secondaryGuardian.alternativePhoneNumber",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Email"
                value={values.guardianInfo.secondaryGuardian.email}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.secondaryGuardian.email",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Occupation"
                value={values.guardianInfo.secondaryGuardian.occupation}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.secondaryGuardian.occupation",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Address"
                value={values.guardianInfo.secondaryGuardian.address}
                onChange={(event) =>
                  onFieldChange(
                    "guardianInfo.secondaryGuardian.address",
                    event.target.value,
                  )
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6">Student and emergency contact</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Student phone"
                value={values.contactInfo.phoneNumber}
                onChange={(event) =>
                  onFieldChange("contactInfo.phoneNumber", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Student email"
                value={values.contactInfo.email}
                onChange={(event) =>
                  onFieldChange("contactInfo.email", event.target.value)
                }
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
            <Grid item xs={12} md={6}>
              <FormTextField
                label="Current city"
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
            <Grid item xs={12} md={6}>
              <FormTextField
                multiline
                minRows={2}
                label="Current address"
                value={values.contactInfo.currentAddress}
                onChange={(event) =>
                  onFieldChange("contactInfo.currentAddress", event.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                multiline
                minRows={2}
                label="Permanent address"
                value={values.contactInfo.permanentAddress}
                onChange={(event) =>
                  onFieldChange(
                    "contactInfo.permanentAddress",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                required
                label="Emergency contact name"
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
                label="Emergency relation"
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
                label="Emergency phone"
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
                label="Alternative emergency phone"
                value={values.emergencyInfo.alternativePhoneNumber}
                onChange={(event) =>
                  onFieldChange(
                    "emergencyInfo.alternativePhoneNumber",
                    event.target.value,
                  )
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormTextField
                multiline
                minRows={2}
                label="Emergency notes"
                value={values.emergencyInfo.notes}
                onChange={(event) =>
                  onFieldChange("emergencyInfo.notes", event.target.value)
                }
              />
            </Grid>
          </Grid>
        ) : null}

        {activeStep === 2 ? (
          <Stack spacing={3}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Allergies"
                  value={values.medicalInfo.allergiesText}
                  onChange={(event) =>
                    onFieldChange("medicalInfo.allergiesText", event.target.value)
                  }
                  helperText="Comma-separated"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Chronic conditions"
                  value={values.medicalInfo.chronicConditionsText}
                  onChange={(event) =>
                    onFieldChange(
                      "medicalInfo.chronicConditionsText",
                      event.target.value,
                    )
                  }
                  helperText="Comma-separated"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Medications"
                  value={values.medicalInfo.medicationsText}
                  onChange={(event) =>
                    onFieldChange(
                      "medicalInfo.medicationsText",
                      event.target.value,
                    )
                  }
                  helperText="Comma-separated"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Physician name"
                  value={values.medicalInfo.physicianName}
                  onChange={(event) =>
                    onFieldChange("medicalInfo.physicianName", event.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Physician contact"
                  value={values.medicalInfo.physicianContact}
                  onChange={(event) =>
                    onFieldChange(
                      "medicalInfo.physicianContact",
                      event.target.value,
                    )
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormTextField
                  label="Portal access email"
                  value={values.portalAccess.email}
                  onChange={(event) =>
                    onFieldChange("portalAccess.email", event.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12}>
                <FormTextField
                  multiline
                  minRows={2}
                  label="Medical notes"
                  value={values.medicalInfo.notes}
                  onChange={(event) =>
                    onFieldChange("medicalInfo.notes", event.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Stack sx={{ pt: 1.5 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={values.portalAccess.enabled}
                        onChange={(event) =>
                          onFieldChange(
                            "portalAccess.enabled",
                            event.target.checked,
                          )
                        }
                      />
                    }
                    label="Enable portal access metadata"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={values.academicInfo.isPromotionReady}
                        onChange={(event) =>
                          onFieldChange(
                            "academicInfo.isPromotionReady",
                            event.target.checked,
                          )
                        }
                      />
                    }
                    label="Mark as promotion ready"
                  />
                </Stack>
              </Grid>
            </Grid>

            <Divider />

            <Stack spacing={2}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", md: "center" }}
              >
                <div>
                  <Typography variant="h6">Document metadata</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Attach metadata records for certificates, identity proofs, and
                    admission documents.
                  </Typography>
                </div>
                <Button
                  variant="outlined"
                  startIcon={<AddRoundedIcon />}
                  onClick={onAddDocument}
                >
                  Add document
                </Button>
              </Stack>

              {values.documents.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No document metadata added yet.
                </Typography>
              ) : null}

              {values.documents.map((document, index) => (
                <Box
                  key={`${document.title}-${index}`}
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
                        Document {index + 1}
                      </Typography>
                      <IconButton
                        color="error"
                        onClick={() => onRemoveDocument(index)}
                      >
                        <DeleteOutlineRoundedIcon />
                      </IconButton>
                    </Stack>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="Title"
                          value={document.title}
                          onChange={(event) =>
                            onDocumentChange(index, "title", event.target.value)
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="Category"
                          value={document.category}
                          onChange={(event) =>
                            onDocumentChange(index, "category", event.target.value)
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="Document number"
                          value={document.documentNumber}
                          onChange={(event) =>
                            onDocumentChange(
                              index,
                              "documentNumber",
                              event.target.value,
                            )
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="File name"
                          value={document.fileName}
                          onChange={(event) =>
                            onDocumentChange(index, "fileName", event.target.value)
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="URL"
                          value={document.url}
                          onChange={(event) =>
                            onDocumentChange(index, "url", event.target.value)
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="MIME type"
                          value={document.mimeType}
                          onChange={(event) =>
                            onDocumentChange(index, "mimeType", event.target.value)
                          }
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormTextField
                          label="File size (KB)"
                          value={document.fileSizeKb}
                          onChange={(event) =>
                            onDocumentChange(index, "fileSizeKb", event.target.value)
                          }
                        />
                      </Grid>
                    </Grid>
                  </Stack>
                </Box>
              ))}
            </Stack>

            <FormTextField
              multiline
              minRows={3}
              label="Notes"
              value={values.notes}
              onChange={(event) => onFieldChange("notes", event.target.value)}
            />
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
                  ? "Save student"
                  : "Admit student"}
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

export default StudentFormWizard;
