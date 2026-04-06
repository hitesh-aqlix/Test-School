import InboxRoundedIcon from "@mui/icons-material/InboxRounded";
import {
  Box,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

const AppDataTable = ({
  columns = [],
  rows = [],
  emptyState = "No records found.",
}) => (
  <TableContainer component={Paper} sx={{ borderRadius: 6 }}>
    <Table size="small" stickyHeader>
      <TableHead>
        <TableRow>
          {columns.map((column) => (
            <TableCell key={column.key}>
              {column.label}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length} sx={{ py: 7 }}>
              <Stack spacing={1.5} alignItems="center" textAlign="center">
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 4,
                    bgcolor: "rgba(14, 32, 88, 0.05)",
                    color: "secondary.main",
                  }}
                >
                  <InboxRoundedIcon />
                </Box>
                <Typography variant="subtitle1">Nothing to show yet</Typography>
                <Typography variant="body2" color="text.secondary">
                  {emptyState}
                </Typography>
              </Stack>
            </TableCell>
          </TableRow>
        ) : (
          rows.map((row) => (
            <TableRow key={row.id} hover>
              {columns.map((column) => (
                <TableCell key={column.key}>
                  {column.render ? column.render(row[column.key], row) : row[column.key]}
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  </TableContainer>
);

export default AppDataTable;
