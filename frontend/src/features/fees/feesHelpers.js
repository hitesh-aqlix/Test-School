export const defaultFeeStructureFilters = {
  search: "",
  status: "active",
  academicYear: "",
  className: "",
  section: "",
};

export const defaultFeeAssignmentFilters = {
  search: "",
  status: "active",
  paymentStatus: "",
  academicYear: "",
  className: "",
  section: "",
  studentId: "",
};

export const defaultFeePaymentFilters = {
  search: "",
  paymentMode: "",
  status: "",
  startDate: "",
  endDate: "",
};

export const defaultPendingFeeFilters = {
  search: "",
  paymentStatus: "",
  academicYear: "",
  className: "",
  section: "",
  status: "active",
};

export const createPaginationState = () => ({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
});

export const createCollectionState = (filters) => ({
  list: [],
  selectedRecord: null,
  listStatus: "idle",
  detailStatus: "idle",
  mutationStatus: "idle",
  error: null,
  filters,
  pagination: createPaginationState(),
});

export const formatCurrency = (value, fallback = "INR 0") => {
  const amount = Number(value ?? 0);

  if (Number.isNaN(amount)) {
    return fallback;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const feeStatusOptions = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export const feePaymentStatusOptions = [
  { value: "", label: "All payment states" },
  { value: "unpaid", label: "Unpaid" },
  { value: "partial", label: "Partial" },
  { value: "paid", label: "Paid" },
];

export const feeBillingCycleOptions = [
  { value: "one-time", label: "One Time" },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "term", label: "Term" },
  { value: "annual", label: "Annual" },
];

export const discountTypeOptions = [
  { value: "none", label: "No discount" },
  { value: "flat", label: "Flat amount" },
  { value: "percentage", label: "Percentage" },
];

export const paymentModeOptions = [
  { value: "Cash", label: "Cash" },
  { value: "Card", label: "Card" },
  { value: "UPI", label: "UPI" },
  { value: "Net Banking", label: "Net Banking" },
  { value: "Cheque", label: "Cheque" },
];

export const createEmptyFeeItem = () => ({
  feeTypeName: "",
  feeTypeCode: "",
  amount: "",
  discountType: "none",
  discountValue: "",
  concessionAmount: "",
  isOptional: false,
  isRecurring: false,
  notes: "",
});

export const mapFeeItemsForForm = (items = []) =>
  items.length > 0
    ? items.map((item) => ({
        feeTypeName: item.feeTypeName ?? "",
        feeTypeCode: item.feeTypeCode ?? "",
        amount: item.amount ?? "",
        discountType: item.discountType ?? "none",
        discountValue: item.discountValue ?? "",
        concessionAmount: item.concessionAmount ?? "",
        isOptional: Boolean(item.isOptional),
        isRecurring: Boolean(item.isRecurring),
        notes: item.notes ?? "",
      }))
    : [createEmptyFeeItem()];
