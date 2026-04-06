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
import { getAcademicDefinition } from "../../constants/academics/academicsDefinitions";
import {
  canManageAcademicEntity,
  canViewAcademicEntity,
} from "../../features/academics/academicsAccess";
import AcademicStatusChip from "../../features/academics/components/AcademicStatusChip";
import AcademicsFiltersBar from "../../features/academics/components/AcademicsFiltersBar";
import {
  buildAcademicSummary,
  defaultAcademicFilters,
  formatAcademicAuditTimestamp,
} from "../../features/academics/academicsHelpers";
import {
  clearAcademicEntityError,
  deactivateAcademicEntityRecord,
  fetchAcademicRecords,
  selectAcademicBucket,
  setAcademicFilters,
  setAcademicPage,
  setAcademicPageSize,
  updateAcademicEntityRecordStatus,
} from "../../features/academics/academicsSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const AcademicRecordListPage = ({ page }) => {
  const { entityKey } = useParams();
  const definition = getAcademicDefinition(entityKey);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchValue, setSearchValue] = useState(defaultAcademicFilters.search);
  const [pendingAction, setPendingAction] = useState(null);
  const bucket = useAppSelector((state) =>
    selectAcademicBucket(state, entityKey ?? ""),
  );
  const { list, listStatus, mutationStatus, filters, pagination, error } = bucket;
  const canManage = canManageAcademicEntity(user, entityKey);

  useEffect(() => {
    if (!definition || !canViewAcademicEntity(user, entityKey)) {
      return undefined;
    }

    setSearchValue(filters.search);
    dispatch(fetchAcademicRecords(entityKey));

    return () => {
      dispatch(clearAcademicEntityError(entityKey));
    };
  }, [
    definition,
    dispatch,
    entityKey,
    filters.academicYear,
    filters.className,
    filters.endDate,
    filters.search,
    filters.section,
    filters.startDate,
    filters.status,
    pagination.limit,
    pagination.page,
    user,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (entityKey && searchValue !== filters.search) {
        dispatch(
          setAcademicFilters({
            entityKey,
            filters: {
              search: searchValue,
            },
          }),
        );
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, entityKey, filters.search, searchValue]);

  const columns = useMemo(
    () => [
      {
        key: "record",
        label: definition?.singularLabel ?? "Record",
        render: (_value, row) => (
          <Stack spacing={0.45}>
            <Typography variant="subtitle2">{row.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {row.summary || "Structured academic record"}
            </Typography>
          </Stack>
        ),
      },
      {
        key: "updatedAt",
        label: "Last Updated",
        render: (value) => formatAcademicAuditTimestamp(value),
      },
      {
        key: "status",
        label: "Status",
        render: (value) => <AcademicStatusChip value={value} />,
      },
      {
        key: "actions",
        label: "Actions",
        render: (_value, row) => {
          const actions = [
            {
              label: "View details",
              onClick: () => navigate(`${page.basePath}/${entityKey}/${row.id}`),
            },
          ];

          if (canManage) {
            actions.push({
              label: "Edit record",
              onClick: () =>
                navigate(`${page.basePath}/${entityKey}/${row.id}/edit`),
            });

            if (row.status === "inactive") {
              actions.push({
                label: "Reactivate",
                onClick: () =>
                  dispatch(
                    updateAcademicEntityRecordStatus({
                      entityKey,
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
    [canManage, definition?.singularLabel, dispatch, entityKey, navigate, page.basePath],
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
          The requested academics entity is not available.
        </Alert>
      </Stack>
    );
  }

  if (!canViewAcademicEntity(user, entityKey)) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={definition.title}
          subtitle={definition.listDescription}
          chipLabel="Restricted"
        />
        <Alert severity="warning">
          You do not have access to view this academics register.
        </Alert>
      </Stack>
    );
  }

  const rows = list.map((record) => ({
    ...record,
    record: record.title,
    summary: buildAcademicSummary(definition, record),
  }));

  const handleReset = () => {
    setSearchValue(defaultAcademicFilters.search);
    dispatch(
      setAcademicFilters({
        entityKey,
        filters: defaultAcademicFilters,
      }),
    );
  };

  const handleDeactivate = async () => {
    if (!pendingAction) {
      return;
    }

    try {
      await dispatch(
        deactivateAcademicEntityRecord({
          entityKey,
          recordId: pendingAction.id,
        }),
      ).unwrap();
      setPendingAction(null);
    } catch {
      // Slice exposes API errors at page level.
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

      <AcademicsFiltersBar
        definition={definition}
        searchValue={searchValue}
        filters={filters}
        onSearchChange={setSearchValue}
        onFilterChange={(nextFilters) =>
          dispatch(
            setAcademicFilters({
              entityKey,
              filters: nextFilters,
            }),
          )
        }
        onReset={handleReset}
        onAddRecord={() => navigate(`${page.basePath}/${entityKey}/new`)}
        canCreate={canManage}
      />

      <Paper sx={{ borderRadius: 4, overflow: "hidden" }}>
        {listStatus === "loading" ? <LinearProgress /> : null}
        <Stack spacing={2} sx={{ p: { xs: 2.25, md: 3 } }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            spacing={1}
          >
            <Stack spacing={0.45}>
              <Typography variant="h6">{definition.pluralLabel} register</Typography>
              <Typography variant="body2" color="text.secondary">
                Search, review, and lifecycle actions are handled from this one academics workspace.
              </Typography>
            </Stack>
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
                setAcademicPage({
                  entityKey,
                  page: nextPage + 1,
                }),
              )
            }
            onRowsPerPageChange={(event) =>
              dispatch(
                setAcademicPageSize({
                  entityKey,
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
        description="The record stays available for history and reporting, but it will be marked inactive."
        confirmText={mutationStatus === "loading" ? "Updating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setPendingAction(null)}
        onConfirm={handleDeactivate}
      >
        {pendingAction ? (
          <Typography variant="body2">
            {pendingAction.title} will no longer appear as an active academics record.
          </Typography>
        ) : null}
      </AppDialog>
    </Stack>
  );
};

export default AcademicRecordListPage;

