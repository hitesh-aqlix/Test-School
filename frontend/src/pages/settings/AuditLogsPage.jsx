import React, { useEffect, useState } from "react";
import {
  Container,
  Box,
  Stack,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  MenuItem,
  Button,
  Chip,
  Pagination,
  Alert,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { fetchAuditLogs } from "../../features/settings/settingsSlice";

const AuditLogsPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { logs, pagination, status, error } = useAppSelector((state) => state.settings.auditLogs);

  const [filters, setFilters] = useState({
    page: 1,
    limit: 50,
    userId: "",
    action: "",
    entityType: "",
    startDate: null,
    endDate: null,
    sortBy: "timestamp",
    sortOrder: "desc",
  });

  useEffect(() => {
    dispatch(fetchAuditLogs(filters));
  }, [dispatch, filters]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      page: 1, // Reset to first page when filters change
    }));
  };

  const handlePageChange = (event, value) => {
    setFilters((prev) => ({
      ...prev,
      page: value,
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      page: 1,
      limit: 50,
      userId: "",
      action: "",
      entityType: "",
      startDate: null,
      endDate: null,
      sortBy: "timestamp",
      sortOrder: "desc",
    });
  };

  const formatAction = (action) => {
    return action
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const getActionColor = (action) => {
    if (action.includes("CREATE")) return "success";
    if (action.includes("UPDATE")) return "info";
    if (action.includes("DELETE")) return "error";
    if (action.includes("LOGIN") || action.includes("LOGOUT")) return "primary";
    return "default";
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  if (status === "loading" && !logs) {
    return <FullScreenLoader message="Loading audit logs..." />;
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 3 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h4" gutterBottom>
              {page.title}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {page.description}
            </Typography>
          </Box>

          {error && (
            <Alert severity="error">
              {error}
            </Alert>
          )}

          {/* Filters */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Stack spacing={3}>
                <Typography variant="h6">Filters</Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, 1fr)",
                      md: "repeat(4, 1fr)",
                    },
                    gap: 2,
                  }}
                >
                  <TextField
                    label="Action"
                    value={filters.action}
                    onChange={(e) => handleFilterChange("action", e.target.value)}
                    placeholder="e.g., UPDATE_PROFILE"
                    InputProps={{
                      endAdornment: filters.action && (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => handleFilterChange("action", "")}
                          >
                            <ClearIcon />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    label="Entity Type"
                    value={filters.entityType}
                    onChange={(e) => handleFilterChange("entityType", e.target.value)}
                    placeholder="e.g., User"
                    InputProps={{
                      endAdornment: filters.entityType && (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => handleFilterChange("entityType", "")}
                          >
                            <ClearIcon />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="Start Date"
                      value={filters.startDate}
                      onChange={(date) => handleFilterChange("startDate", date)}
                      slotProps={{
                        textField: {
                          size: "small",
                          InputProps: {
                            endAdornment: filters.startDate && (
                              <InputAdornment position="end">
                                <IconButton
                                  size="small"
                                  onClick={() => handleFilterChange("startDate", null)}
                                >
                                  <ClearIcon />
                                </IconButton>
                              </InputAdornment>
                            ),
                          },
                        },
                      }}
                    />
                  </LocalizationProvider>

                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DatePicker
                      label="End Date"
                      value={filters.endDate}
                      onChange={(date) => handleFilterChange("endDate", date)}
                      slotProps={{
                        textField: {
                          size: "small",
                          InputProps: {
                            endAdornment: filters.endDate && (
                              <InputAdornment position="end">
                                <IconButton
                                  size="small"
                                  onClick={() => handleFilterChange("endDate", null)}
                                >
                                  <ClearIcon />
                                </IconButton>
                              </InputAdornment>
                            ),
                          },
                        },
                      }}
                    />
                  </LocalizationProvider>
                </Box>

                <Box sx={{ display: "flex", gap: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={handleClearFilters}
                    startIcon={<ClearIcon />}
                  >
                    Clear Filters
                  </Button>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          {/* Results */}
          <Card>
            <CardContent sx={{ p: 0 }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>User</TableCell>
                      <TableCell>Action</TableCell>
                      <TableCell>Entity Type</TableCell>
                      <TableCell>Entity ID</TableCell>
                      <TableCell>IP Address</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {logs?.map((log) => (
                      <TableRow key={log._id} hover>
                        <TableCell>
                          {formatTimestamp(log.timestamp)}
                        </TableCell>
                        <TableCell>
                          <Stack>
                            <Typography variant="body2">
                              {log.userId?.profile?.firstName} {log.userId?.profile?.lastName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {log.userId?.email}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={formatAction(log.action)}
                            color={getActionColor(log.action)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{log.entityType}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
                            {log.entityId?.toString().slice(-8)}
                          </Typography>
                        </TableCell>
                        <TableCell>{log.ipAddress}</TableCell>
                      </TableRow>
                    ))}
                    {logs?.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">
                            No audit logs found
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {pagination && pagination.totalPages > 1 && (
                <Box sx={{ p: 2, display: "flex", justifyContent: "center" }}>
                  <Pagination
                    count={pagination.totalPages}
                    page={pagination.currentPage}
                    onChange={handlePageChange}
                    color="primary"
                  />
                </Box>
              )}
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Container>
  );
};

export default AuditLogsPage;