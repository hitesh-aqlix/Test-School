import { useEffect, useMemo, useState } from "react";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import PageHero from "../../components/common/PageHero";
import FormTextField from "../../components/forms/FormTextField";
import {
  canAssignTransport,
} from "../../features/transport/transportAccess";
import TransportFiltersBar from "../../features/transport/components/TransportFiltersBar";
import TransportStatusChip from "../../features/transport/components/TransportStatusChip";
import {
  createTransportAssignmentRecord,
  deactivateTransportAssignmentRecord,
  fetchTransportAssignments,
  setTransportCollectionFilters,
  setTransportCollectionPage,
  setTransportCollectionPageSize,
  updateTransportAssignmentRecord,
  updateTransportAssignmentRecordStatus,
} from "../../features/transport/transportSlice";
import {
  defaultTransportAssignmentFilters,
  formatCurrency,
  transportAssignmentStatusOptions,
  transportBillingCycleOptions,
} from "../../features/transport/transportHelpers";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { studentService } from "../../services/students/studentService";
import { transportService } from "../../services/transport/transportService";

const buildInitialState = () => ({
  studentId: "",
  routeId: "",
  pickupLocationId: "",
  dropLocationId: "",
  academicYear: "",
  assignedOn: "",
  effectiveFrom: "",
  effectiveTo: "",
  status: "active",
  transportFee: {
    feeTypeName: "",
    feeTypeCode: "",
    amount: "",
    billingCycle: "monthly",
    linkedFeeReference: "",
  },
  notes: "",
});

const mapRecordToFormState = (record) => ({
  studentId: record.studentId ?? "",
  routeId: record.routeId ?? "",
  pickupLocationId: record.pickupLocationId ?? "",
  dropLocationId: record.dropLocationId ?? "",
  academicYear: record.academicYear ?? "",
  assignedOn: record.assignedOn?.slice?.(0, 10) ?? "",
  effectiveFrom: record.effectiveFrom?.slice?.(0, 10) ?? "",
  effectiveTo: record.effectiveTo?.slice?.(0, 10) ?? "",
  status: record.status ?? "active",
  transportFee: {
    feeTypeName: record.transportFee?.feeTypeName ?? "",
    feeTypeCode: record.transportFee?.feeTypeCode ?? "",
    amount: record.transportFee?.amount ?? "",
    billingCycle: record.transportFee?.billingCycle ?? "monthly",
    linkedFeeReference: record.transportFee?.linkedFeeReference ?? "",
  },
  notes: record.notes ?? "",
});

const TransportAssignmentPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const canAssign = canAssignTransport(user);
  const [searchValue, setSearchValue] = useState(defaultTransportAssignmentFilters.search);
  const [studentOptions, setStudentOptions] = useState([]);
  const [routeOptions, setRouteOptions] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formState, setFormState] = useState(buildInitialState);
  const [formError, setFormError] = useState("");
  const bucket = useAppSelector((state) => state.transport.assignments);
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [studentsResponse, routesResponse, locationsResponse] = await Promise.all([
          studentService.getStudents({
            page: 1,
            limit: 100,
            status: "active",
          }),
          transportService.getRoutes({
            page: 1,
            limit: 100,
            status: "active",
          }),
          transportService.getLocations({
            page: 1,
            limit: 100,
            status: "active",
          }),
        ]);

        setStudentOptions(studentsResponse.students ?? []);
        setRouteOptions(routesResponse.records ?? []);
        setLocationOptions(locationsResponse.records ?? []);
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    setSearchValue(filters.search);
  }, [filters.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== filters.search) {
        dispatch(
          setTransportCollectionFilters({
            bucket: "assignments",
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
    dispatch(fetchTransportAssignments());
  }, [
    dispatch,
    filters.academicYear,
    filters.className,
    filters.routeId,
    filters.search,
    filters.section,
    filters.status,
    pagination.limit,
    pagination.page,
  ]);

  const handleRouteSelect = (routeId) => {
    const route = routeOptions.find((item) => item.id === routeId);

    setFormState((currentState) => ({
      ...currentState,
      routeId,
      academicYear: route?.academicYear ?? currentState.academicYear,
      transportFee: {
        ...currentState.transportFee,
        feeTypeName: route?.transportFee?.feeTypeName ?? currentState.transportFee.feeTypeName,
        feeTypeCode: route?.transportFee?.feeTypeCode ?? currentState.transportFee.feeTypeCode,
        amount: route?.transportFee?.amount ?? currentState.transportFee.amount,
        billingCycle:
          route?.transportFee?.billingCycle ?? currentState.transportFee.billingCycle,
      },
    }));
  };

  const handleReset = () => {
    setSearchValue(defaultTransportAssignmentFilters.search);
    dispatch(
      setTransportCollectionFilters({
        bucket: "assignments",
        filters: defaultTransportAssignmentFilters,
      }),
    );
  };

  const validateForm = () => {
    if (!formState.studentId || !formState.routeId) {
      return "Student and route are required.";
    }

    return "";
  };

  const handleSubmit = async () => {
    const nextError = validateForm();

    if (nextError) {
      setFormError(nextError);
      return;
    }

    setFormError("");

    try {
      if (editingRecord) {
        await dispatch(
          updateTransportAssignmentRecord({
            assignmentId: editingRecord.id,
            payload: formState,
          }),
        ).unwrap();
      } else {
        await dispatch(createTransportAssignmentRecord(formState)).unwrap();
      }

      setDialogOpen(false);
      setEditingRecord(null);
      setFormState(buildInitialState());
    } catch {
      // The slice exposes the API error.
    }
  };

  const columns = useMemo(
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
        key: "route",
        label: "Route",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">{row.routeSnapshot?.routeName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.pickupLocationName || "Pickup not set"} to {row.dropLocationName || "Drop not set"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "academic",
        label: "Academic",
        render: (_value, row) => (
          <Stack spacing={0.35}>
            <Typography variant="body2">
              {row.studentSnapshot?.className} ({row.studentSnapshot?.section || "-"})
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {row.academicYear || "Academic year not set"}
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
          const actions = [];

          if (canAssign) {
            actions.push({
              label: "Edit assignment",
              onClick: () => {
                setEditingRecord(row);
                setFormState(mapRecordToFormState(row));
                setFormError("");
                setDialogOpen(true);
              },
            });

            actions.push(
              row.status === "inactive"
                ? {
                    label: "Reactivate",
                    onClick: () =>
                      dispatch(
                        updateTransportAssignmentRecordStatus({
                          assignmentId: row.id,
                          payload: { status: "active" },
                        }),
                      ),
                  }
                : {
                    label: "Deactivate",
                    color: "error",
                    onClick: () => dispatch(deactivateTransportAssignmentRecord(row.id)),
                  },
            );
          }

          return <RowActionMenu actions={actions} />;
        },
      },
    ],
    [canAssign, dispatch],
  );

  if (loadingOptions && list.length === 0) {
    return <LinearProgress />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Student Transport Assignments"
        subtitle="Link students to transport routes, pickup points, and fee-ready transport metadata."
        chipLabel={`${pagination.total} assignments`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {formError ? <Alert severity="warning">{formError}</Alert> : null}

      <TransportFiltersBar
        title="Assignment workspace"
        description="Filter transport assignments by route, class, section, or status before making updates."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onReset={handleReset}
        onAdd={
          canAssign
            ? () => {
                setEditingRecord(null);
                setFormState(buildInitialState());
                setFormError("");
                setDialogOpen(true);
              }
            : null
        }
        addLabel="Assign Student"
        filters={[
          {
            key: "routeId",
            label: "Route",
            value: filters.routeId,
            options: [{ value: "", label: "All routes" }, ...routeOptions.map((route) => ({
              value: route.id,
              label: route.routeName,
            }))],
            onChange: (value) =>
              dispatch(
                setTransportCollectionFilters({
                  bucket: "assignments",
                  filters: { routeId: value },
                }),
              ),
          },
          {
            key: "className",
            label: "Class",
            value: filters.className,
            onChange: (value) =>
              dispatch(
                setTransportCollectionFilters({
                  bucket: "assignments",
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
                  bucket: "assignments",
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
                  bucket: "assignments",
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
            emptyState="No student transport assignments match the selected filters."
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(
                setTransportCollectionPage({
                  bucket: "assignments",
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setTransportCollectionPageSize({
                  bucket: "assignments",
                  limit: Number(event.target.value),
                }),
              )
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>
          <Stack spacing={0.5}>
            <Typography variant="h6">
              {editingRecord ? "Edit Transport Assignment" : "Assign Student to Transport"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Link the student to an active route and capture pickup, timeline, and fee metadata.
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                select
                label="Student"
                value={formState.studentId}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    studentId: event.target.value,
                  }))
                }
              >
                <MenuItem value="">Select student</MenuItem>
                {studentOptions.map((student) => (
                  <MenuItem key={student.id} value={student.id}>
                    {student.basicProfile?.firstName} {student.basicProfile?.lastName} |{" "}
                    {student.academicInfo?.admissionNumber}
                  </MenuItem>
                ))}
              </FormTextField>
              <FormTextField
                select
                label="Route"
                value={formState.routeId}
                onChange={(event) => handleRouteSelect(event.target.value)}
              >
                <MenuItem value="">Select route</MenuItem>
                {routeOptions.map((route) => (
                  <MenuItem key={route.id} value={route.id}>
                    {route.routeName} | {route.startLocationName || "Start"} to {route.endLocationName || "End"}
                  </MenuItem>
                ))}
              </FormTextField>
              <FormTextField
                label="Academic Year"
                value={formState.academicYear}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    academicYear: event.target.value,
                  }))
                }
              />
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                select
                label="Pickup Location"
                value={formState.pickupLocationId}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    pickupLocationId: event.target.value,
                  }))
                }
              >
                <MenuItem value="">Use route default</MenuItem>
                {locationOptions.map((location) => (
                  <MenuItem key={location.id} value={location.id}>
                    {location.locationName}
                  </MenuItem>
                ))}
              </FormTextField>
              <FormTextField
                select
                label="Drop Location"
                value={formState.dropLocationId}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    dropLocationId: event.target.value,
                  }))
                }
              >
                <MenuItem value="">Use route default</MenuItem>
                {locationOptions.map((location) => (
                  <MenuItem key={location.id} value={location.id}>
                    {location.locationName}
                  </MenuItem>
                ))}
              </FormTextField>
              <FormTextField
                select
                label="Status"
                value={formState.status}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    status: event.target.value,
                  }))
                }
              >
                {transportAssignmentStatusOptions
                  .filter((option) => option.value)
                  .map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
              </FormTextField>
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                type="date"
                label="Assigned On"
                value={formState.assignedOn}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    assignedOn: event.target.value,
                  }))
                }
                InputLabelProps={{ shrink: true }}
              />
              <FormTextField
                type="date"
                label="Effective From"
                value={formState.effectiveFrom}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    effectiveFrom: event.target.value,
                  }))
                }
                InputLabelProps={{ shrink: true }}
              />
              <FormTextField
                type="date"
                label="Effective To"
                value={formState.effectiveTo}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    effectiveTo: event.target.value,
                  }))
                }
                InputLabelProps={{ shrink: true }}
              />
            </Stack>

            <Stack spacing={0.5}>
              <Typography variant="subtitle2">Transport fee metadata</Typography>
              <Typography variant="body2" color="text.secondary">
                These fields are transport-fee-linkage ready and can be reused by future billing workflows.
              </Typography>
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                label="Fee Type Name"
                value={formState.transportFee.feeTypeName}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    transportFee: {
                      ...currentState.transportFee,
                      feeTypeName: event.target.value,
                    },
                  }))
                }
              />
              <FormTextField
                label="Fee Type Code"
                value={formState.transportFee.feeTypeCode}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    transportFee: {
                      ...currentState.transportFee,
                      feeTypeCode: event.target.value,
                    },
                  }))
                }
              />
              <FormTextField
                type="number"
                label="Amount"
                value={formState.transportFee.amount}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    transportFee: {
                      ...currentState.transportFee,
                      amount: event.target.value,
                    },
                  }))
                }
              />
              <FormTextField
                select
                label="Billing Cycle"
                value={formState.transportFee.billingCycle}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    transportFee: {
                      ...currentState.transportFee,
                      billingCycle: event.target.value,
                    },
                  }))
                }
              >
                {transportBillingCycleOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                label="Linked Fee Reference"
                value={formState.transportFee.linkedFeeReference}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    transportFee: {
                      ...currentState.transportFee,
                      linkedFeeReference: event.target.value,
                    },
                  }))
                }
              />
              <FormTextField
                label="Notes"
                value={formState.notes}
                onChange={(event) =>
                  setFormState((currentState) => ({
                    ...currentState,
                    notes: event.target.value,
                  }))
                }
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={handleSubmit} disabled={mutationStatus === "loading"}>
            {mutationStatus === "loading"
              ? "Saving..."
              : editingRecord
                ? "Save Changes"
                : "Create Assignment"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default TransportAssignmentPage;
