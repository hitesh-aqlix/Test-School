import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  LinearProgress,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import AppDataTable from "../../components/tables/AppDataTable";
import PageHero from "../../components/common/PageHero";
import {
  canManageTransport,
} from "../../features/transport/transportAccess";
import TransportFiltersBar from "../../features/transport/components/TransportFiltersBar";
import TransportStatusChip from "../../features/transport/components/TransportStatusChip";
import {
  clearTransportSelection,
  fetchTransportRouteById,
  fetchTransportRouteStudents,
  setTransportCollectionFilters,
  setTransportCollectionPage,
  setTransportCollectionPageSize,
} from "../../features/transport/transportSlice";
import {
  defaultTransportAssignmentFilters,
  formatCurrency,
  transportAssignmentStatusOptions,
} from "../../features/transport/transportHelpers";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const RouteMetaLine = ({ label, value }) => (
  <Stack spacing={0.35}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body2">{value || "Not available"}</Typography>
  </Stack>
);

const TransportRouteDetailPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { routeId } = useParams();
  const { user } = useAuth();
  const canManage = canManageTransport(user);
  const [searchValue, setSearchValue] = useState(defaultTransportAssignmentFilters.search);
  const routeBucket = useAppSelector((state) => state.transport.routes);
  const studentsBucket = useAppSelector((state) => state.transport.routeStudents);
  const { selectedRecord, detailStatus, error } = routeBucket;
  const {
    list,
    listStatus,
    filters,
    pagination,
    error: studentsError,
  } = studentsBucket;

  useEffect(() => {
    dispatch(fetchTransportRouteById(routeId));
    dispatch(
      setTransportCollectionFilters({
        bucket: "routeStudents",
        filters: defaultTransportAssignmentFilters,
      }),
    );

    return () => {
      dispatch(clearTransportSelection("routes"));
    };
  }, [dispatch, routeId]);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(
          setTransportCollectionFilters({
            bucket: "routeStudents",
            filters: {
              search: searchValue,
            },
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, searchValue]);

  useEffect(() => {
    dispatch(fetchTransportRouteStudents(routeId));
  }, [
    dispatch,
    filters.academicYear,
    filters.className,
    filters.search,
    filters.section,
    filters.status,
    pagination.limit,
    pagination.page,
    routeId,
  ]);

  const stopColumns = useMemo(
    () => [
      {
        key: "locationName",
        label: "Stop",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.locationName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.pickupPoint || row.landmark || "No pickup point"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "timing",
        label: "Timing",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.pickupTime || "No pickup time"}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.dropTime || "No drop time"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "fee",
        label: "Stop Fee",
        render: (_value, row) => formatCurrency(row.stopFeeAmount),
      },
    ],
    [],
  );

  const studentColumns = useMemo(
    () => [
      {
        key: "student",
        label: "Student",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.studentSnapshot?.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.studentSnapshot?.admissionNumber}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "classInfo",
        label: "Class",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">
              {row.studentSnapshot?.className} ({row.studentSnapshot?.section || "-"})
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Roll: {row.studentSnapshot?.rollNumber || "Not assigned"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "pickup",
        label: "Pickup / Drop",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.pickupLocationName || "Pickup not set"}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.dropLocationName || "Drop not set"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <TransportStatusChip value={value} />,
      },
    ],
    [],
  );

  const handleReset = () => {
    setSearchValue(defaultTransportAssignmentFilters.search);
    dispatch(
      setTransportCollectionFilters({
        bucket: "routeStudents",
        filters: defaultTransportAssignmentFilters,
      }),
    );
  };

  if (detailStatus === "loading" && !selectedRecord) {
    return <FullScreenLoader message="Loading transport route..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={selectedRecord?.routeName || "Transport Route Detail"}
        subtitle={selectedRecord?.summary || page.description}
        chipLabel={`${selectedRecord?.assignedStudentCount || 0} assigned students`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {studentsError ? <Alert severity="error">{studentsError}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            justifyContent="space-between"
            spacing={2}
            alignItems={{ xs: "flex-start", lg: "center" }}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6">Route overview</Typography>
              <Typography variant="body2" color="text.secondary">
                Route coverage, operational fleet, and fee defaults are summarized here for quick review.
              </Typography>
            </Stack>

            {canManage ? (
              <Button variant="contained" onClick={() => navigate(`${page.basePath}/routes/${routeId}/edit`)}>
                Edit Route
              </Button>
            ) : null}
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2} flexWrap="wrap" useFlexGap>
            <RouteMetaLine label="Academic Year" value={selectedRecord?.academicYear} />
            <RouteMetaLine
              label="Vehicle"
              value={selectedRecord?.assignedVehicleSnapshot?.vehicleName}
            />
            <RouteMetaLine
              label="Driver"
              value={selectedRecord?.assignedDriverSnapshot?.fullName}
            />
            <RouteMetaLine
              label="Transport Fee"
              value={formatCurrency(selectedRecord?.transportFee?.amount)}
            />
            <RouteMetaLine
              label="Billing Cycle"
              value={selectedRecord?.transportFee?.billingCycle}
            />
            <RouteMetaLine label="Status" value={selectedRecord?.status} />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <RouteMetaLine label="Start Location" value={selectedRecord?.startLocationName} />
            <RouteMetaLine label="End Location" value={selectedRecord?.endLocationName} />
            <RouteMetaLine label="Distance" value={`${selectedRecord?.distanceKm || 0} KM`} />
            <RouteMetaLine
              label="Estimated Duration"
              value={`${selectedRecord?.estimatedDurationMinutes || 0} minutes`}
            />
          </Stack>

          <TransportStatusChip value={selectedRecord?.status} />
        </Stack>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <Typography variant="h6">Route stops</Typography>
          <AppDataTable
            columns={stopColumns}
            rows={selectedRecord?.stops ?? []}
            emptyState="No stops are configured for this route yet."
          />
        </Stack>
      </Paper>

      <TransportFiltersBar
        title="Assigned students"
        description="Review route-wise transport assignments, pickup coverage, and class-level usage from one view."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        filters={[
          {
            key: "className",
            label: "Class",
            value: filters.className,
            onChange: (value) =>
              dispatch(
                setTransportCollectionFilters({
                  bucket: "routeStudents",
                  filters: { className: value },
                }),
              ),
          },
          {
            key: "section",
            label: "Section",
            value: filters.section,
            onChange: (value) =>
              dispatch(
                setTransportCollectionFilters({
                  bucket: "routeStudents",
                  filters: { section: value },
                }),
              ),
          },
          {
            key: "status",
            label: "Status",
            value: filters.status,
            options: transportAssignmentStatusOptions,
            onChange: (value) =>
              dispatch(
                setTransportCollectionFilters({
                  bucket: "routeStudents",
                  filters: { status: value },
                }),
              ),
          },
        ]}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <AppDataTable
            columns={studentColumns}
            rows={list}
            emptyState="No students are assigned to this route."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(
                setTransportCollectionPage({
                  bucket: "routeStudents",
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setTransportCollectionPageSize({
                  bucket: "routeStudents",
                  limit: Number(event.target.value),
                }),
              )
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>
    </Stack>
  );
};

export default TransportRouteDetailPage;
