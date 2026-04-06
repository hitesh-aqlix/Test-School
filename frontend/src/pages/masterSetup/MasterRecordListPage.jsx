import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  LinearProgress,
  Paper,
  Stack,
  TablePagination,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import AppDialog from "../../components/dialogs/AppDialog";
import AppDataTable from "../../components/tables/AppDataTable";
import RowActionMenu from "../../components/tables/RowActionMenu";
import { getMasterSetupDefinition } from "../../constants/masterSetup/masterSetupDefinitions";
import {
  canManageMasterSetup,
  canViewMasterSetup,
} from "../../features/masterSetup/masterSetupAccess";
import MasterRecordStatusChip from "../../features/masterSetup/components/MasterRecordStatusChip";
import MasterSetupFiltersBar from "../../features/masterSetup/components/MasterSetupFiltersBar";
import {
  buildMasterSummary,
  defaultMasterFilters,
  formatAuditTimestamp,
} from "../../features/masterSetup/masterSetupHelpers";
import {
  clearMasterError,
  deactivateMasterRecord,
  fetchMasterRecords,
  selectMasterSetupBucket,
  setMasterFilters,
  setMasterPage,
  setMasterPageSize,
  updateMasterRecordStatus,
} from "../../features/masterSetup/masterSetupSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const SectionTitle = ({ title, subtitle }) => (
  <Stack spacing={0.5}>
    <Typography variant="h6">{title}</Typography>
    <Typography variant="body2" color="text.secondary">
      {subtitle}
    </Typography>
  </Stack>
);

const MasterRecordListPage = ({ page }) => {
  const { masterKey } = useParams();
  const definition = getMasterSetupDefinition(masterKey);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultMasterFilters.search);
  const [pendingAction, setPendingAction] = useState(null);
  const bucket = useAppSelector((state) =>
    selectMasterSetupBucket(state, masterKey ?? ""),
  );
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const canCreateOrEdit = canManageMasterSetup(user);

  useEffect(() => {
    if (!definition || !canViewMasterSetup(user)) {
      return undefined;
    }

    setSearchValue(filters.search);
    dispatch(fetchMasterRecords(masterKey));

    return () => {
      dispatch(clearMasterError(masterKey));
    };
  }, [
    definition,
    dispatch,
    filters.search,
    filters.status,
    masterKey,
    pagination.limit,
    pagination.page,
    user,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (masterKey && searchValue !== filters.search) {
        dispatch(
          setMasterFilters({
            masterKey,
            filters: {
              search: searchValue,
            },
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, filters.search, masterKey, searchValue]);

  const columns = useMemo(
    () => [
      {
        key: "record",
        label: definition?.singularLabel ?? "Record",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.code ? `Code: ${row.code}` : row.shortName || "No code assigned"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "summary",
        label: "Configuration",
        render: (value) => (
          <Typography variant="body2" color="text.secondary">
            {value}
          </Typography>
        ),
      },
      {
        key: "updatedAt",
        label: "Last Updated",
        render: (value) => formatAuditTimestamp(value),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <MasterRecordStatusChip value={value} />,
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [
            {
              label: "View details",
              onClick: () => navigate(`${page.basePath}/${masterKey}/${row.id}`),
            },
          ];

          if (canCreateOrEdit) {
            actions.push({
              label: "Edit record",
              onClick: () =>
                navigate(`${page.basePath}/${masterKey}/${row.id}/edit`),
            });

            if (row.status === "inactive") {
              actions.push({
                label: "Reactivate",
                onClick: () =>
                  dispatch(
                    updateMasterRecordStatus({
                      masterKey,
                      recordId: row.id,
                      payload: {
                        status: "active",
                      },
                    }),
                  ),
              });
            } else {
              actions.push({
                label: "Deactivate",
                onClick: () => setPendingAction(row),
                color: "error",
              });
            }
          }

          return <RowActionMenu actions={actions} />;
        },
      },
    ],
    [canCreateOrEdit, definition?.singularLabel, dispatch, masterKey, navigate, page.basePath],
  );

  if (!definition) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={page.title}
          subtitle={page.description}
          chipLabel="Unavailable"
        />
        <Alert severity="warning">
          The requested master setup type is not available.
        </Alert>
      </Stack>
    );
  }

  const rows = list.map((record) => ({
    ...record,
    record: record.name,
    summary: buildMasterSummary(definition, record),
  }));

  const handleStatusFilterChange = (value) => {
    dispatch(
      setMasterFilters({
        masterKey,
        filters: {
          status: value,
        },
      }),
    );
  };

  const handleReset = () => {
    setSearchValue(defaultMasterFilters.search);
    dispatch(
      setMasterFilters({
        masterKey,
        filters: defaultMasterFilters,
      }),
    );
  };

  const handleDeactivate = async () => {
    if (!pendingAction) {
      return;
    }

    try {
      await dispatch(
        deactivateMasterRecord({
          masterKey,
          recordId: pendingAction.id,
        }),
      ).unwrap();
      setPendingAction(null);
    } catch {
      // The slice exposes the API error state for the page.
    }
  };

  if (listStatus === "loading" && list.length === 0) {
    return <FullScreenLoader message={`Loading ${definition.pluralLabel.toLowerCase()}...`} />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={definition.title}
        subtitle={definition.listDescription}
        chipLabel={`${pagination.total} records`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <MasterSetupFiltersBar
        definition={definition}
        searchValue={searchValue}
        status={filters.status}
        onSearchChange={setSearchValue}
        onStatusChange={handleStatusFilterChange}
        onReset={handleReset}
        onAddRecord={() => navigate(`${page.basePath}/${masterKey}/new`)}
        canCreate={canCreateOrEdit}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            spacing={1}
          >
            <SectionTitle
              title={`${definition.pluralLabel} register`}
              subtitle="All search, detail, and lifecycle actions are managed from this one consistent screen."
            />
            <Typography variant="body2" color="text.secondary">
              Page {pagination.page} of {pagination.totalPages}
            </Typography>
          </Stack>

          <AppDataTable
            columns={columns}
            rows={rows}
            emptyState={`No ${definition.pluralLabel.toLowerCase()} match the selected filters.`}
          />

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(pagination.page - 1, 0)}
            rowsPerPage={pagination.limit}
            onPageChange={(_event, nextPage) =>
              dispatch(
                setMasterPage({
                  masterKey,
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setMasterPageSize({
                  masterKey,
                  limit: Number(event.target.value),
                }),
              )
            }
            rowsPerPageOptions={[10, 20, 30, 50]}
          />
        </Stack>
      </Paper>

      <AppDialog
        open={Boolean(pendingAction)}
        title={`Deactivate ${definition.singularLabel.toLowerCase()}?`}
        description="The record will remain available for history and reporting, but it will be marked inactive."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setPendingAction(null)}
        onConfirm={handleDeactivate}
      >
        {pendingAction ? (
          <Typography variant="body2">
            {pendingAction.name} will no longer appear as an active{" "}
            {definition.singularLabel.toLowerCase()}.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default MasterRecordListPage;
