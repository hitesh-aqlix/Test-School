import { useEffect, useMemo, useState } from "react";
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
import TransportCatalogDialog from "../../features/transport/components/TransportCatalogDialog";
import TransportFiltersBar from "../../features/transport/components/TransportFiltersBar";
import TransportStatusChip from "../../features/transport/components/TransportStatusChip";
import {
  canManageTransport,
} from "../../features/transport/transportAccess";
import {
  deactivateTransportDriverRecord,
  deactivateTransportLocationRecord,
  deactivateTransportVehicleRecord,
  fetchTransportDrivers,
  fetchTransportLocations,
  fetchTransportVehicles,
  setTransportCollectionFilters,
  setTransportCollectionPage,
  setTransportCollectionPageSize,
  updateTransportDriverRecordStatus,
  updateTransportLocationRecordStatus,
  updateTransportVehicleRecordStatus,
  createTransportDriverRecord,
  createTransportLocationRecord,
  createTransportVehicleRecord,
  updateTransportDriverRecord,
  updateTransportLocationRecord,
  updateTransportVehicleRecord,
} from "../../features/transport/transportSlice";
import {
  defaultTransportDriverFilters,
  defaultTransportLocationFilters,
  defaultTransportVehicleFilters,
  transportStatusOptions,
  vehicleTypeOptions,
} from "../../features/transport/transportHelpers";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatDate } from "../../utils/formatting";

const buildInitialState = (entityKey) => {
  if (entityKey === "locations") {
    return {
      locationName: "",
      locationCode: "",
      pickupPoint: "",
      landmark: "",
      area: "",
      city: "",
      state: "",
      country: "",
      pincode: "",
      distanceKm: "",
      notes: "",
      status: "active",
    };
  }

  if (entityKey === "vehicles") {
    return {
      vehicleName: "",
      registrationNumber: "",
      vehicleType: "bus",
      capacity: "",
      model: "",
      color: "",
      gpsEnabled: false,
      attendantName: "",
      attendantPhone: "",
      insuranceExpiry: "",
      permitExpiry: "",
      fitnessExpiry: "",
      notes: "",
      status: "active",
    };
  }

  return {
    fullName: "",
    phoneNumber: "",
    alternatePhoneNumber: "",
    email: "",
    licenseNumber: "",
    licenseExpiry: "",
    experienceYears: "",
    address: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    notes: "",
    status: "active",
  };
};

const mapRecordToFormState = (entityKey, record) => {
  if (!record) {
    return buildInitialState(entityKey);
  }

  if (entityKey === "locations") {
    return {
      locationName: record.locationName ?? "",
      locationCode: record.locationCode ?? "",
      pickupPoint: record.pickupPoint ?? "",
      landmark: record.landmark ?? "",
      area: record.area ?? "",
      city: record.city ?? "",
      state: record.state ?? "",
      country: record.country ?? "",
      pincode: record.pincode ?? "",
      distanceKm: record.distanceKm ?? "",
      notes: record.notes ?? "",
      status: record.status ?? "active",
    };
  }

  if (entityKey === "vehicles") {
    return {
      vehicleName: record.vehicleName ?? "",
      registrationNumber: record.registrationNumber ?? "",
      vehicleType: record.vehicleType ?? "bus",
      capacity: record.capacity ?? "",
      model: record.model ?? "",
      color: record.color ?? "",
      gpsEnabled: Boolean(record.gpsEnabled),
      attendantName: record.attendantName ?? "",
      attendantPhone: record.attendantPhone ?? "",
      insuranceExpiry: record.insuranceExpiry?.slice?.(0, 10) ?? "",
      permitExpiry: record.permitExpiry?.slice?.(0, 10) ?? "",
      fitnessExpiry: record.fitnessExpiry?.slice?.(0, 10) ?? "",
      notes: record.notes ?? "",
      status: record.status ?? "active",
    };
  }

  return {
    fullName: record.fullName ?? "",
    phoneNumber: record.phoneNumber ?? "",
    alternatePhoneNumber: record.alternatePhoneNumber ?? "",
    email: record.email ?? "",
    licenseNumber: record.licenseNumber ?? "",
    licenseExpiry: record.licenseExpiry?.slice?.(0, 10) ?? "",
    experienceYears: record.experienceYears ?? "",
    address: record.address ?? "",
    emergencyContactName: record.emergencyContactName ?? "",
    emergencyContactPhone: record.emergencyContactPhone ?? "",
    notes: record.notes ?? "",
    status: record.status ?? "active",
  };
};

const validateForm = (entityKey, formState) => {
  if (entityKey === "locations" && !formState.locationName) {
    return "Location name is required.";
  }

  if (
    entityKey === "vehicles" &&
    (!formState.vehicleName || !formState.registrationNumber)
  ) {
    return "Vehicle name and registration number are required.";
  }

  if (
    entityKey === "drivers" &&
    (!formState.fullName || !formState.phoneNumber || !formState.licenseNumber)
  ) {
    return "Driver name, phone number, and license number are required.";
  }

  return "";
};

const TransportCatalogPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const canManage = canManageTransport(user);
  const entityKey = page.entityKey;
  const bucketName =
    entityKey === "locations"
      ? "locations"
      : entityKey === "vehicles"
        ? "vehicles"
        : "drivers";
  const bucket = useAppSelector((state) => state.transport[bucketName]);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const [searchValue, setSearchValue] = useState(filters.search);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formState, setFormState] = useState(buildInitialState(entityKey));
  const [formError, setFormError] = useState("");

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(
          setTransportCollectionFilters({
            bucket: bucketName,
            filters: {
              search: searchValue,
            },
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [bucketName, dispatch, filters.search, searchValue]);

  useEffect(() => {
    if (entityKey === "locations") {
      dispatch(fetchTransportLocations());
      return;
    }

    if (entityKey === "vehicles") {
      dispatch(fetchTransportVehicles());
      return;
    }

    dispatch(fetchTransportDrivers());
  }, [
    bucketName,
    dispatch,
    entityKey,
    filters.city,
    filters.search,
    filters.status,
    filters.vehicleType,
    pagination.limit,
    pagination.page,
  ]);

  const config = useMemo(() => {
    if (entityKey === "locations") {
      return {
        title: "Location Master",
        subtitle:
          "Maintain pickup points, route landmarks, and location coverage used by the transport team.",
        addLabel: "Add Location",
        resetFilters: defaultTransportLocationFilters,
        columns: [
          {
            key: "location",
            label: "Location",
            render: (_value, row) => (
              <Stack spacing={0.45}>
                <Typography variant="subtitle2">{row.locationName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.pickupPoint || row.area || "No pickup point"}
                </Typography>
              </Stack>
            ),
          },
          {
            key: "area",
            label: "Coverage",
            render: (_value, row) => (
              <Stack spacing={0.35}>
                <Typography variant="body2">
                  {[row.city, row.state].filter(Boolean).join(", ") || "Location only"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.distanceKm ? `${row.distanceKm} KM` : "Distance not added"}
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
        filters: [
          {
            key: "city",
            label: "City",
            value: filters.city,
            onChange: (value) =>
              dispatch(
                setTransportCollectionFilters({
                  bucket: bucketName,
                  filters: { city: value },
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
                  bucket: bucketName,
                  filters: { status: value },
                }),
              ),
          },
        ],
      };
    }

    if (entityKey === "vehicles") {
      return {
        title: "Vehicle Management",
        subtitle:
          "Manage school fleet details, capacity, document expiry reminders, and operational status.",
        addLabel: "Add Vehicle",
        resetFilters: defaultTransportVehicleFilters,
        columns: [
          {
            key: "vehicle",
            label: "Vehicle",
            render: (_value, row) => (
              <Stack spacing={0.45}>
                <Typography variant="subtitle2">{row.vehicleName}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.registrationNumber}
                </Typography>
              </Stack>
            ),
          },
          {
            key: "fleet",
            label: "Fleet Info",
            render: (_value, row) => (
              <Stack spacing={0.35}>
                <Typography variant="body2">
                  {row.vehicleType} | {row.capacity || 0} seats
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.model || "Model not added"}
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
        filters: [
          {
            key: "vehicleType",
            label: "Vehicle Type",
            value: filters.vehicleType,
            options: vehicleTypeOptions,
            onChange: (value) =>
              dispatch(
                setTransportCollectionFilters({
                  bucket: bucketName,
                  filters: { vehicleType: value },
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
                  bucket: bucketName,
                  filters: { status: value },
                }),
              ),
          },
        ],
      };
    }

    return {
      title: "Driver Management",
      subtitle:
        "Maintain transport driver profiles, license validity, and emergency contact metadata.",
      addLabel: "Add Driver",
      resetFilters: defaultTransportDriverFilters,
      columns: [
        {
          key: "driver",
          label: "Driver",
          render: (_value, row) => (
            <Stack spacing={0.45}>
              <Typography variant="subtitle2">{row.fullName}</Typography>
              <Typography variant="body2" color="text.secondary">
                {row.phoneNumber}
              </Typography>
            </Stack>
          ),
        },
        {
          key: "license",
          label: "License",
          render: (_value, row) => (
            <Stack spacing={0.35}>
              <Typography variant="body2">{row.licenseNumber}</Typography>
              <Typography variant="body2" color="text.secondary">
                Expires {formatDate(row.licenseExpiry)}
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
      filters: [
        {
          key: "status",
          label: "Status",
          value: filters.status,
          options: transportStatusOptions,
          onChange: (value) =>
            dispatch(
              setTransportCollectionFilters({
                bucket: bucketName,
                filters: { status: value },
              }),
            ),
        },
      ],
    };
  }, [bucketName, dispatch, entityKey, filters.city, filters.status, filters.vehicleType]);

  const columns = useMemo(() => {
    const actionsColumn = {
      key: "actions",
      label: "Actions",
      render: (_value, row) => {
        const actions = [];

        if (canManage) {
          actions.push({
            label: `Edit ${entityKey.slice(0, -1)}`,
            onClick: () => {
              setEditingRecord(row);
              setFormState(mapRecordToFormState(entityKey, row));
              setFormError("");
              setDialogOpen(true);
            },
          });

          actions.push(
            row.status === "inactive"
              ? {
                  label: "Reactivate",
                  onClick: () => {
                    const statusAction =
                      entityKey === "locations"
                        ? updateTransportLocationRecordStatus
                        : entityKey === "vehicles"
                          ? updateTransportVehicleRecordStatus
                          : updateTransportDriverRecordStatus;

                    dispatch(
                      statusAction({
                        [`${entityKey.slice(0, -1)}Id`]: row.id,
                        payload: { status: "active" },
                      }),
                    );
                  },
                }
              : {
                  label: "Deactivate",
                  color: "error",
                  onClick: () => {
                    const deactivateAction =
                      entityKey === "locations"
                        ? deactivateTransportLocationRecord
                        : entityKey === "vehicles"
                          ? deactivateTransportVehicleRecord
                          : deactivateTransportDriverRecord;

                    dispatch(deactivateAction(row.id));
                  },
                },
          );
        }

        return <RowActionMenu actions={actions} />;
      },
    };

    return [...config.columns, actionsColumn];
  }, [canManage, config.columns, dispatch, entityKey]);

  const handleReset = () => {
    setSearchValue(config.resetFilters.search ?? "");
    dispatch(
      setTransportCollectionFilters({
        bucket: bucketName,
        filters: config.resetFilters,
      }),
    );
  };

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setFormState(buildInitialState(entityKey));
    setFormError("");
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    const nextError = validateForm(entityKey, formState);

    if (nextError) {
      setFormError(nextError);
      return;
    }

    setFormError("");

    try {
      if (editingRecord) {
        if (entityKey === "locations") {
          await dispatch(
            updateTransportLocationRecord({
              locationId: editingRecord.id,
              payload: formState,
            }),
          ).unwrap();
        } else if (entityKey === "vehicles") {
          await dispatch(
            updateTransportVehicleRecord({
              vehicleId: editingRecord.id,
              payload: formState,
            }),
          ).unwrap();
        } else {
          await dispatch(
            updateTransportDriverRecord({
              driverId: editingRecord.id,
              payload: formState,
            }),
          ).unwrap();
        }
      } else if (entityKey === "locations") {
        await dispatch(createTransportLocationRecord(formState)).unwrap();
      } else if (entityKey === "vehicles") {
        await dispatch(createTransportVehicleRecord(formState)).unwrap();
      } else {
        await dispatch(createTransportDriverRecord(formState)).unwrap();
      }

      setDialogOpen(false);
      setEditingRecord(null);
    } catch {
      // The slice exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={config.title}
        subtitle={config.subtitle}
        chipLabel={`${pagination.total} records`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {formError ? <Alert severity="warning">{formError}</Alert> : null}

      <TransportFiltersBar
        title={config.title}
        description={config.subtitle}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={canManage ? handleOpenCreate : null}
        addLabel={config.addLabel}
        filters={config.filters}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <AppDataTable
            columns={columns}
            rows={list}
            emptyState={`No ${entityKey} match the selected filters.`}
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(
                setTransportCollectionPage({
                  bucket: bucketName,
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setTransportCollectionPageSize({
                  bucket: bucketName,
                  limit: Number(event.target.value),
                }),
              )
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <TransportCatalogDialog
        entityKey={entityKey}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
        formState={formState}
        setFormState={setFormState}
        loading={mutationStatus === "loading"}
        isEditing={Boolean(editingRecord)}
      />
    </Stack>
  );
};

export default TransportCatalogPage;
