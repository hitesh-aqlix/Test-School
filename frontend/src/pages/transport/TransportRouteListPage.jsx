import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  LinearProgress,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import PageHero from "../../components/common/PageHero";
import {
  canManageTransport,
} from "../../features/transport/transportAccess";
import TransportFiltersBar from "../../features/transport/components/TransportFiltersBar";
import TransportStatusChip from "../../features/transport/components/TransportStatusChip";
import {
  deactivateTransportRouteRecord,
  fetchTransportRoutes,
  setTransportCollectionFilters,
  setTransportCollectionPage,
  setTransportCollectionPageSize,
  updateTransportRouteRecordStatus,
} from "../../features/transport/transportSlice";
import {
  defaultTransportRouteFilters,
  formatCurrency,
  transportStatusOptions,
} from "../../features/transport/transportHelpers";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const TransportRouteListPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = canManageTransport(user);
  const [searchValue, setSearchValue] = useState(defaultTransportRouteFilters.search);
  const bucket = useAppSelector((state) => state.transport.routes);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(
          setTransportCollectionFilters({
            bucket: "routes",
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
    dispatch(fetchTransportRoutes());
  }, [
    dispatch,
    filters.academicYear,
    filters.search,
    filters.status,
    pagination.limit,
    pagination.page,
  ]);

  const columns = useMemo(
    () => [
      {
        key: "route",
        label: "Route",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.routeName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.routeCode || "No code"} | {row.assignedStudentCount || 0} students
            </Typography>
          </Stack>
        ),
      },
      {
        key: "coverage",
        label: "Coverage",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">
              {row.startLocationName || "Start"} to {row.endLocationName || "End"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {row.academicYear || "Academic year not set"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "fleet",
        label: "Vehicle & Driver",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">
              {row.assignedVehicleSnapshot?.vehicleName || "Vehicle not assigned"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {row.assignedDriverSnapshot?.fullName || "Driver not assigned"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "fee",
        label: "Transport Fee",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">
              {formatCurrency(row.transportFee?.amount)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {row.transportFee?.billingCycle || "Monthly"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <TransportStatusChip value={value} />,
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [
            {
              label: "View route",
              onClick: () => navigate(`${page.basePath}/routes/${row.id}`),
            },
          ];

          if (canManage) {
            actions.push({
              label: "Edit route",
              onClick: () => navigate(`${page.basePath}/routes/${row.id}/edit`),
            });

            actions.push(
              row.status === "inactive"
                ? {
                    label: "Reactivate",
                    onClick: () =>
                      dispatch(
                        updateTransportRouteRecordStatus({
                          routeId: row.id,
                          payload: { status: "active" },
                        }),
                      ),
                  }
                : {
                    label: mutationStatus === "loading" ? "Updating..." : "Deactivate",
                    color: "error",
                    onClick: () => dispatch(deactivateTransportRouteRecord(row.id)),
                  },
            );
          }

          return <RowActionMenu actions={actions} />;
        },
      },
    ],
    [canManage, dispatch, mutationStatus, navigate, page.basePath],
  );

  const handleReset = () => {
    setSearchValue(defaultTransportRouteFilters.search);
    dispatch(
      setTransportCollectionFilters({
        bucket: "routes",
        filters: defaultTransportRouteFilters,
      }),
    );
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Transport Routes"
        subtitle="Review route coverage, assigned fleet, fee metadata, and current transport availability."
        chipLabel={`${pagination.total} routes`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <TransportFiltersBar
        title="Route directory"
        description="Search routes by name, academic year, or current transport status before opening detail and assignment views."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManage ? () => navigate(`${page.basePath}/routes/new`) : null}
        addLabel="Add Route"
        filters={[
          {
            key: "academicYear",
            label: "Academic Year",
            value: filters.academicYear,
            onChange: (value) =>
              dispatch(
                setTransportCollectionFilters({
                  bucket: "routes",
                  filters: { academicYear: value },
                }),
              ),
          },
          {
            key: "status",
            label: "Status",
            value: filters.status,
            options: transportStatusOptions,
            onChange: (value) =>
              dispatch(
                setTransportCollectionFilters({
                  bucket: "routes",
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
            columns={columns}
            rows={list}
            emptyState="No transport routes match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(
                setTransportCollectionPage({
                  bucket: "routes",
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setTransportCollectionPageSize({
                  bucket: "routes",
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

export default TransportRouteListPage;
