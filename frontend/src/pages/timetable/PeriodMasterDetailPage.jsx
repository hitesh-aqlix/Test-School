import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  Chip,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import {
  clearSelectedPeriodMaster,
  fetchPeriodMasterById,
} from "../../features/timetable/timetableSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const PeriodMasterDetailPage = ({ page }) => {
  const { periodId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { selectedRecord, detailStatus, error } = useAppSelector(
    (state) => state.timetable.periodMasters,
  );

  useEffect(() => {
    dispatch(fetchPeriodMasterById(periodId));

    return () => {
      dispatch(clearSelectedPeriodMaster());
    };
  }, [dispatch, periodId]);

  if (
    detailStatus === "loading" ||
    (selectedRecord?.id !== periodId && detailStatus !== "failed")
  ) {
    return <FullScreenLoader message="Loading period master..." />;
  }

  const record = selectedRecord?.id === periodId ? selectedRecord : null;

  if (!record) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title="Period Master"
          subtitle="The selected period master record could not be loaded."
          chipLabel="Unavailable"
        />
        {error ? <Alert severity="error">{error}</Alert> : null}
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={record.periodName}
        subtitle="Review the reusable period definition used during timetable planning."
        chipLabel={record.academicYear}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={`Order ${record.orderIndex}`} variant="outlined" />
            <Chip label={record.status} variant="outlined" />
            {record.isBreak ? <Chip label="Break Period" color="warning" variant="outlined" /> : null}
          </Stack>
          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
            <Button variant="outlined" onClick={() => navigate(`${page.basePath}/periods`)}>
              Back to list
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate(`${page.basePath}/periods/${record.id}/edit`)}
            >
              Edit
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={1.25}>
          <Typography variant="h6">Schedule Details</Typography>
          <Typography variant="body2" color="text.secondary">
            {record.startTime} - {record.endTime}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Period code: {record.periodCode || "Not assigned"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Applies on: {record.applicableDayLabels?.join(", ") || "No days configured"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {record.description || "No period description has been added yet."}
          </Typography>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default PeriodMasterDetailPage;
