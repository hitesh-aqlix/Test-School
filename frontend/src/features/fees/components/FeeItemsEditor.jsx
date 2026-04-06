import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import {
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FormTextField from "../../../components/forms/FormTextField";
import { createEmptyFeeItem, discountTypeOptions } from "../feesHelpers";

const FeeItemsEditor = ({ items = [], onChange }) => {
  const handleItemChange = (index, patch) => {
    onChange(
      items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    );
  };

  const handleAddItem = () => {
    onChange([...items, createEmptyFeeItem()]);
  };

  const handleRemoveItem = (index) => {
    if (items.length === 1) {
      onChange([createEmptyFeeItem()]);
      return;
    }

    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          spacing={1.5}
          alignItems={{ xs: "flex-start", md: "center" }}
        >
          <Stack spacing={0.5}>
            <Typography variant="h6">Fee line items</Typography>
            <Typography variant="body2" color="text.secondary">
              Configure fee heads with discount and concession fields so the record is ready for billing and collections.
            </Typography>
          </Stack>
          <Button variant="outlined" startIcon={<AddRoundedIcon />} onClick={handleAddItem}>
            Add Fee Head
          </Button>
        </Stack>

        {items.map((item, index) => (
          <Stack
            key={`fee-item-${index}`}
            spacing={2}
            sx={{
              p: 2,
              borderRadius: 3,
              border: "1px solid rgba(14, 32, 88, 0.08)",
              bgcolor: "background.paper",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle2">Fee item {index + 1}</Typography>
              <IconButton color="error" onClick={() => handleRemoveItem(index)}>
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                label="Fee Type Name"
                value={item.feeTypeName}
                onChange={(event) =>
                  handleItemChange(index, { feeTypeName: event.target.value })
                }
              />
              <FormTextField
                label="Fee Type Code"
                value={item.feeTypeCode}
                onChange={(event) =>
                  handleItemChange(index, { feeTypeCode: event.target.value })
                }
              />
              <FormTextField
                label="Amount"
                type="number"
                value={item.amount}
                onChange={(event) =>
                  handleItemChange(index, { amount: event.target.value })
                }
              />
            </Stack>

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormTextField
                select
                label="Discount Type"
                value={item.discountType}
                onChange={(event) =>
                  handleItemChange(index, { discountType: event.target.value })
                }
              >
                {discountTypeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </FormTextField>
              <FormTextField
                label="Discount Value"
                type="number"
                value={item.discountValue}
                onChange={(event) =>
                  handleItemChange(index, { discountValue: event.target.value })
                }
              />
              <FormTextField
                label="Concession Amount"
                type="number"
                value={item.concessionAmount}
                onChange={(event) =>
                  handleItemChange(index, {
                    concessionAmount: event.target.value,
                  })
                }
              />
            </Stack>

            <FormTextField
              label="Notes"
              value={item.notes}
              onChange={(event) => handleItemChange(index, { notes: event.target.value })}
              multiline
              minRows={2}
            />

            <Divider />

            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(item.isOptional)}
                    onChange={(event) =>
                      handleItemChange(index, { isOptional: event.target.checked })
                    }
                  />
                }
                label="Optional fee head"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={Boolean(item.isRecurring)}
                    onChange={(event) =>
                      handleItemChange(index, { isRecurring: event.target.checked })
                    }
                  />
                }
                label="Recurring fee head"
              />
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
};

export default FeeItemsEditor;
