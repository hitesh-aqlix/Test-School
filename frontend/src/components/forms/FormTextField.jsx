import { TextField } from "@mui/material";

const FormTextField = ({ helperText, ...props }) => (
  <TextField
    fullWidth
    variant="outlined"
    size="small"
    helperText={helperText ?? " "}
    {...props}
  />
);

export default FormTextField;
