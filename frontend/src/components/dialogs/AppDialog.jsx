import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Typography,
} from "@mui/material";

const AppDialog = ({
  open,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmColor = "primary",
  onClose,
  onConfirm,
  children,
}) => (
  <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
    <DialogTitle>
      <Stack spacing={0.75}>
        <Typography variant="h6">{title}</Typography>
        {description ? (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        ) : null}
      </Stack>
    </DialogTitle>
    <Divider />
    <DialogContent sx={{ py: 2.5 }}>
      {children}
    </DialogContent>
    <Divider />
    <DialogActions sx={{ justifyContent: "space-between" }}>
      <Button onClick={onClose}>{cancelText}</Button>
      <Button variant="contained" color={confirmColor} onClick={onConfirm}>
        {confirmText}
      </Button>
    </DialogActions>
  </Dialog>
);

export default AppDialog;
