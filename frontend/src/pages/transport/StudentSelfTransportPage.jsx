import { useEffect } from "react";
import {
  Alert,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import { fetchMyTransportAssignment } from "../../features/transport/transportSlice";
import { formatCurrency } from "../../features/transport/transportHelpers";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDate } from "../../utils/formatting";

const DetailCard = ({ title, children }) => (
  <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4, height: "100%" }}>
    <Stack spacing={1.5}>
      <Typography variant="h6">{title}</Typography>
      {children}
    </Stack>
  </Paper>
);

const MetaLine = ({ label, value }) => (
  <Stack spacing={0.35}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body2">{value || "Not available"}</Typography>
  </Stack>
);

const StudentSelfTransportPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.transport.selfAssignment);

  useEffect(() => {
    dispatch(fetchMyTransportAssignment());
  }, [dispatch]);

  if (status === "loading" && !data) {
    return <FullScreenLoader message="Loading your transport details..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel="Student transport portal"
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      {data ? (
        <Grid container spacing={3}>
          <Grid item xs={12} lg={6}>
            <DetailCard title="Route Details">
              <MetaLine label="Route" value={data.routeSnapshot?.routeName} />
              <MetaLine label="Pickup" value={data.pickupLocationName} />
              <MetaLine label="Drop" value={data.dropLocationName} />
              <MetaLine label="Academic Year" value={data.academicYear} />
              <MetaLine label="Status" value={data.status} />
            </DetailCard>
          </Grid>

          <Grid item xs={12} lg={6}>
            <DetailCard title="Fleet & Driver">
              <MetaLine label="Vehicle" value={data.vehicleSnapshot?.vehicleName} />
              <MetaLine
                label="Registration Number"
                value={data.vehicleSnapshot?.registrationNumber}
              />
              <MetaLine label="Driver" value={data.driverSnapshot?.fullName} />
              <MetaLine label="Driver Phone" value={data.driverSnapshot?.phoneNumber} />
            </DetailCard>
          </Grid>

          <Grid item xs={12} lg={6}>
            <DetailCard title="Assignment Timeline">
              <MetaLine label="Assigned On" value={formatDate(data.assignedOn)} />
              <MetaLine label="Effective From" value={formatDate(data.effectiveFrom)} />
              <MetaLine label="Effective To" value={formatDate(data.effectiveTo)} />
            </DetailCard>
          </Grid>

          <Grid item xs={12} lg={6}>
            <DetailCard title="Transport Fee">
              <MetaLine
                label="Amount"
                value={formatCurrency(data.transportFee?.amount)}
              />
              <MetaLine
                label="Billing Cycle"
                value={data.transportFee?.billingCycle}
              />
              <MetaLine
                label="Fee Reference"
                value={data.transportFee?.linkedFeeReference}
              />
            </DetailCard>
          </Grid>
        </Grid>
      ) : (
        <Paper sx={{ p: 3, borderRadius: 4 }}>
          <Typography variant="body2" color="text.secondary">
            No transport assignment is linked to your student account yet.
          </Typography>
        </Paper>
      )}
    </Stack>
  );
};

export default StudentSelfTransportPage;
