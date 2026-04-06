import { useState } from "react";
import {
  Box,
  Grid,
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
import StaffStatusChip from "./StaffStatusChip";

const tabValues = [
  { value: "overview", label: "Overview" },
  { value: "contact", label: "Contact" },
  { value: "qualifications", label: "Qualifications" },
  { value: "banking", label: "Bank & Audit" },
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

const StaffProfileTabs = ({ staff }) => {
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
            title="Staff profile"
            subtitle="Identity and role metadata used across the ERP."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Full name"
                  value={formatFullName(
                    staff.basicProfile?.firstName,
                    staff.basicProfile?.middleName,
                    staff.basicProfile?.lastName,
                  )}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Employee code"
                  value={staff.employmentInfo?.employeeCode}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Joining date"
                  value={formatDate(staff.employmentInfo?.joiningDate)}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Department"
                  value={staff.employmentInfo?.department}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Designation"
                  value={staff.employmentInfo?.designation}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Employment type"
                  value={staff.employmentInfo?.employmentType}
                />
              </Grid>
            </Grid>
          </DetailSection>

          <DetailSection
            title="Status and notes"
            subtitle="Operational availability and additional administrative notes."
          >
            <Stack spacing={2}>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <StaffStatusChip value={staff.status} />
              </Stack>
              <DetailItem label="Notes" value={staff.notes} />
            </Stack>
          </DetailSection>
        </Stack>
      ) : null}

      {tab === "contact" ? (
        <Stack spacing={3}>
          <DetailSection
            title="Contact information"
            subtitle="Primary communication and address information."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <DetailItem label="Email" value={staff.contactInfo?.email} />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Phone number"
                  value={staff.contactInfo?.phoneNumber}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Alternative phone"
                  value={staff.contactInfo?.alternativePhoneNumber}
                />
              </Grid>
              <Grid item xs={12}>
                <DetailItem label="Address" value={staff.contactInfo?.address} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="City" value={staff.contactInfo?.city} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="State" value={staff.contactInfo?.state} />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Postal code"
                  value={staff.contactInfo?.postalCode}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="Country" value={staff.contactInfo?.country} />
              </Grid>
            </Grid>
          </DetailSection>

          <DetailSection
            title="Emergency contact"
            subtitle="Important escalation contact information."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Contact name"
                  value={staff.emergencyInfo?.contactName}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Relation"
                  value={staff.emergencyInfo?.relation}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Phone number"
                  value={staff.emergencyInfo?.phoneNumber}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <DetailItem
                  label="Alternative phone"
                  value={staff.emergencyInfo?.alternativePhoneNumber}
                />
              </Grid>
            </Grid>
          </DetailSection>
        </Stack>
      ) : null}

      {tab === "qualifications" ? (
        <DetailSection
          title="Qualification history"
          subtitle="Academic and professional qualification records."
        >
          {staff.qualifications?.length ? (
            <Stack spacing={2}>
              {staff.qualifications.map((qualification, index) => (
                <Paper
                  key={qualification._id ?? `${qualification.qualification}-${index}`}
                  variant="outlined"
                  sx={{ p: 2.5, borderRadius: 4 }}
                >
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={3}>
                      <DetailItem
                        label="Qualification"
                        value={qualification.qualification}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <DetailItem
                        label="Specialization"
                        value={qualification.specialization}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <DetailItem
                        label="Institution"
                        value={qualification.institution}
                      />
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <DetailItem
                        label="Year"
                        value={qualification.yearOfPassing}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <DetailItem label="Score" value={qualification.score} />
                    </Grid>
                  </Grid>
                </Paper>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No qualification records have been added yet.
            </Typography>
          )}
        </DetailSection>
      ) : null}

      {tab === "banking" ? (
        <Stack spacing={3}>
          <DetailSection
            title="Bank metadata"
            subtitle="Payroll-related bank references stored as metadata."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <DetailItem label="Bank name" value={staff.bankInfo?.bankName} />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Account holder"
                  value={staff.bankInfo?.accountHolderName}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Account number metadata"
                  value={staff.bankInfo?.accountNumberMasked}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem label="IFSC code" value={staff.bankInfo?.ifscCode} />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem
                  label="Branch name"
                  value={staff.bankInfo?.branchName}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <DetailItem label="UPI ID" value={staff.bankInfo?.upiId} />
              </Grid>
            </Grid>
          </DetailSection>

          <DetailSection
            title="Audit trail"
            subtitle="Lifecycle timestamps and operator references."
          >
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Created at"
                  value={formatDateTime(staff.createdAt)}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Updated at"
                  value={formatDateTime(staff.updatedAt)}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem
                  label="Deactivated at"
                  value={formatDateTime(staff.deactivatedAt)}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <DetailItem label="Created by" value={staff.createdBy} />
              </Grid>
              <Grid item xs={12} md={6}>
                <DetailItem label="Updated by" value={staff.updatedBy} />
              </Grid>
              <Grid item xs={12} md={6}>
                <DetailItem
                  label="Deactivated by"
                  value={staff.deactivatedBy}
                />
              </Grid>
            </Grid>
          </DetailSection>
        </Stack>
      ) : null}
    </Stack>
  );
};

export default StaffProfileTabs;
