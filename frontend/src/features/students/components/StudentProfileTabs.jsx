import { useState } from "react";
import {
  Box,
  Chip,
  Divider,
  Grid,
  Link,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import {
  formatDate,
  formatDateTime,
  formatFullName,
} from "../../../utils/formatting";
import StudentStatusChip from "./StudentStatusChip";

const tabValues = [
  { value: "overview", label: "Overview" },
  { value: "contacts", label: "Contacts & Guardians" },
  { value: "medical", label: "Medical" },
  { value: "documents", label: "Documents" },
  { value: "audit", label: "Audit" },
];

const DetailItem = ({ label, value }) => (
  <Box>
    <Typography variant="overline" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body1">{value || "Not available"}</Typography>
  </Box>
);

const DetailSection = ({ title, subtitle, children }) => (
  <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 5 }}>
    <Stack spacing={2}>
      <Box>
        <Typography variant="h6">{title}</Typography>
        {subtitle ? (
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {children}
    </Stack>
  </Paper>
);

const ArrayList = ({ items = [], emptyText }) =>
  items.length > 0 ? (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {items.map((item, index) => (
        <Chip key={`${item}-${index}`} label={item} variant="outlined" />
      ))}
    </Stack>
  ) : (
    <Typography variant="body2" color="text.secondary">
      {emptyText}
    </Typography>
  );

const GuardianCard = ({ title, guardian }) => (
  <DetailSection
    title={title}
    subtitle="Guardian identity, contact, and residential information."
  >
    <Grid container spacing={2}>
      <Grid item xs={12} md={3}>
        <DetailItem label="Relation" value={guardian?.relation} />
      </Grid>
      <Grid item xs={12} md={3}>
        <DetailItem
          label="Full name"
          value={formatFullName(guardian?.firstName, guardian?.lastName)}
        />
      </Grid>
      <Grid item xs={12} md={3}>
        <DetailItem label="Phone number" value={guardian?.phoneNumber} />
      </Grid>
      <Grid item xs={12} md={3}>
        <DetailItem
          label="Alternative phone"
          value={guardian?.alternativePhoneNumber}
        />
      </Grid>
      <Grid item xs={12} md={4}>
        <DetailItem label="Email" value={guardian?.email} />
      </Grid>
      <Grid item xs={12} md={4}>
        <DetailItem label="Occupation" value={guardian?.occupation} />
      </Grid>
      <Grid item xs={12} md={4}>
        <DetailItem label="Address" value={guardian?.address} />
      </Grid>
    </Grid>
  </DetailSection>
);

const StudentProfileTabs = ({ student, isSelfView = false }) => {
  const [tab, setTab] = useState("overview");

  return (
    <Stack spacing={3}>
      <Paper sx={{ borderRadius: 5 }}>
        <Tabs
          value={tab}
          onChange={(_event, nextValue) => setTab(nextValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 1.5, pt: 1 }}
        >
          {tabValues.map((item) => (
            <Tab key={item.value} value={item.value} label={item.label} />
          ))}
        </Tabs>
      </Paper>

      {tab === "overview" ? (
        <Stack spacing={3}>
          <DetailSection
            title="Student profile"
            subtitle="Identity and admission details used across academics, communication, and ERP workflows."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Full name"
                  value={formatFullName(
                    student.basicProfile?.firstName,
                    student.basicProfile?.middleName,
                    student.basicProfile?.lastName,
                  )}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="Gender" value={student.basicProfile?.gender} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Date of birth"
                  value={formatDate(student.basicProfile?.dateOfBirth)}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Blood group"
                  value={student.basicProfile?.bloodGroup}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Admission number"
                  value={student.academicInfo?.admissionNumber}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Roll number"
                  value={student.academicInfo?.rollNumber}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Admission date"
                  value={formatDate(student.academicInfo?.admissionDate)}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Academic year"
                  value={student.academicInfo?.academicYear}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Class / Section"
                  value={formatFullName(
                    student.academicInfo?.className,
                    student.academicInfo?.section
                      ? `(${student.academicInfo.section})`
                      : "",
                  )}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="Stream" value={student.academicInfo?.stream} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="House" value={student.academicInfo?.house} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Transport route"
                  value={student.academicInfo?.transportRoute}
                />
              </Grid>
            </Grid>
          </DetailSection>

          <DetailSection
            title="Lifecycle and promotion"
            subtitle="Status controls and promotion-ready metadata for academic progression."
          >
            <Stack spacing={2}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <StudentStatusChip value={student.status} />
                <StudentStatusChip value={student.studentStatus} variant="outlined" />
                {student.academicInfo?.isPromotionReady ? (
                  <Chip label="Promotion ready" color="primary" />
                ) : (
                  <Chip label="Promotion pending" variant="outlined" />
                )}
              </Stack>
              {student.academicInfo?.promotionHistory?.length ? (
                <Stack spacing={1.5}>
                  {student.academicInfo.promotionHistory.map((entry) => (
                    <Paper
                      key={entry._id ?? `${entry.academicYear}-${entry.toClassName}`}
                      variant="outlined"
                      sx={{ p: 2, borderRadius: 4 }}
                    >
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={3}>
                          <DetailItem
                            label="Academic year"
                            value={entry.academicYear}
                          />
                        </Grid>
                        <Grid item xs={12} md={3}>
                          <DetailItem
                            label="From"
                            value={formatFullName(
                              entry.fromClassName,
                              entry.fromSection ? `(${entry.fromSection})` : "",
                            )}
                          />
                        </Grid>
                        <Grid item xs={12} md={3}>
                          <DetailItem
                            label="To"
                            value={formatFullName(
                              entry.toClassName,
                              entry.toSection ? `(${entry.toSection})` : "",
                            )}
                          />
                        </Grid>
                        <Grid item xs={12} md={3}>
                          <DetailItem
                            label="Promotion date"
                            value={formatDate(entry.promotedOn)}
                          />
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No promotion history has been recorded yet.
                </Typography>
              )}
            </Stack>
          </DetailSection>

          <DetailSection
            title={isSelfView ? "Emergency and portal access" : "Emergency access"}
            subtitle="Critical contact metadata used for operational and health-related escalations."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Emergency contact"
                  value={student.emergencyInfo?.contactName}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Relation"
                  value={student.emergencyInfo?.relation}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Phone number"
                  value={student.emergencyInfo?.phoneNumber}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Alternative phone"
                  value={student.emergencyInfo?.alternativePhoneNumber}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DetailItem
                  label="Portal access email"
                  value={student.portalAccess?.email}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DetailItem
                  label="Portal access"
                  value={student.portalAccess?.enabled ? "Enabled" : "Disabled"}
                />
              </Grid>
            </Grid>
          </DetailSection>
        </Stack>
      ) : null}

      {tab === "contacts" ? (
        <Stack spacing={3}>
          <DetailSection
            title="Student contact details"
            subtitle="Primary contact and address information."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <DetailItem label="Email" value={student.contactInfo?.email} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Phone number"
                  value={student.contactInfo?.phoneNumber}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Alternative phone"
                  value={student.contactInfo?.alternativePhoneNumber}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="City" value={student.contactInfo?.city} />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem label="State" value={student.contactInfo?.state} />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Postal code"
                  value={student.contactInfo?.postalCode}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem label="Country" value={student.contactInfo?.country} />
              </Grid>
              <Grid item xs={12} md={6}>
                <DetailItem
                  label="Current address"
                  value={student.contactInfo?.currentAddress}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DetailItem
                  label="Permanent address"
                  value={student.contactInfo?.permanentAddress}
                />
              </Grid>
            </Grid>
          </DetailSection>

          <GuardianCard
            title="Primary guardian"
            guardian={student.guardianInfo?.primaryGuardian}
          />

          <GuardianCard
            title="Secondary guardian"
            guardian={student.guardianInfo?.secondaryGuardian}
          />
        </Stack>
      ) : null}

      {tab === "medical" ? (
        <Stack spacing={3}>
          <DetailSection
            title="Medical profile"
            subtitle="Allergies, medications, physician references, and care notes."
          >
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="overline" color="text.secondary">
                  Allergies
                </Typography>
                <ArrayList
                  items={student.medicalInfo?.allergies}
                  emptyText="No allergies captured."
                />
              </Box>
              <Divider />
              <Box>
                <Typography variant="overline" color="text.secondary">
                  Chronic conditions
                </Typography>
                <ArrayList
                  items={student.medicalInfo?.chronicConditions}
                  emptyText="No chronic conditions captured."
                />
              </Box>
              <Divider />
              <Box>
                <Typography variant="overline" color="text.secondary">
                  Medications
                </Typography>
                <ArrayList
                  items={student.medicalInfo?.medications}
                  emptyText="No medications captured."
                />
              </Box>
            </Stack>
          </DetailSection>

          <DetailSection
            title="Clinical contact"
            subtitle="Physician references and additional medical notes."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Physician name"
                  value={student.medicalInfo?.physicianName}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Physician contact"
                  value={student.medicalInfo?.physicianContact}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem label="Notes" value={student.medicalInfo?.notes} />
              </Grid>
            </Grid>
          </DetailSection>
        </Stack>
      ) : null}

      {tab === "documents" ? (
        <DetailSection
          title="Document metadata"
          subtitle="Uploaded document references stored against the student profile."
        >
          {student.documents?.length ? (
            <Stack spacing={2}>
              {student.documents.map((document) => (
                <Paper
                  key={document._id ?? `${document.title}-${document.documentNumber}`}
                  variant="outlined"
                  sx={{ p: 2.5, borderRadius: 4 }}
                >
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={3}>
                      <DetailItem label="Title" value={document.title} />
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <DetailItem label="Category" value={document.category} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <DetailItem
                        label="Document number"
                        value={document.documentNumber}
                      />
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <DetailItem label="File name" value={document.fileName} />
                    </Grid>
                    <Grid item xs={12} md={2}>
                      <DetailItem
                        label="File size"
                        value={
                          document.fileSizeKb
                            ? `${document.fileSizeKb} KB`
                            : "Not available"
                        }
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <DetailItem label="MIME type" value={document.mimeType} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <DetailItem
                        label="Uploaded at"
                        value={formatDateTime(document.uploadedAt)}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <Typography variant="overline" color="text.secondary">
                        Reference URL
                      </Typography>
                      {document.url ? (
                        <Typography variant="body1">
                          <Link href={document.url} target="_blank" rel="noreferrer">
                            Open document reference
                          </Link>
                        </Typography>
                      ) : (
                        <Typography variant="body1">Not available</Typography>
                      )}
                    </Grid>
                  </Grid>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No document metadata has been recorded for this student yet.
            </Typography>
          )}
        </DetailSection>
      ) : null}

      {tab === "audit" ? (
        <DetailSection
          title="Audit trail"
          subtitle="Lifecycle timestamps and operator references for the student record."
        >
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <DetailItem label="Record status" value={student.status} />
            </Grid>
            <Grid item xs={12} md={3}>
              <DetailItem
                label="Student status"
                value={student.studentStatus}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <DetailItem
                label="Created at"
                value={formatDateTime(student.createdAt)}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <DetailItem
                label="Updated at"
                value={formatDateTime(student.updatedAt)}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <DetailItem label="Created by" value={student.createdBy} />
            </Grid>
            <Grid item xs={12} md={4}>
              <DetailItem label="Updated by" value={student.updatedBy} />
            </Grid>
            <Grid item xs={12} md={4}>
              <DetailItem
                label="Deactivated at"
                value={formatDateTime(student.deactivatedAt)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <DetailItem
                label="Deactivated by"
                value={student.deactivatedBy}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <DetailItem label="Notes" value={student.notes} />
            </Grid>
          </Grid>
        </DetailSection>
      ) : null}
    </Stack>
  );
};

export default StudentProfileTabs;
