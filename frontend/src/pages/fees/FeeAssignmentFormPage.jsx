import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Button,
  MenuItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import FormTextField from "../../components/forms/FormTextField";
import FeeItemsEditor from "../../features/fees/components/FeeItemsEditor";
import {
  feeBillingCycleOptions,
  feeStatusOptions,
  mapFeeItemsForForm,
} from "../../features/fees/feesHelpers";
import {
  clearSelectedFeeAssignment,
  createFeeAssignmentRecord,
  fetchFeeAssignmentById,
  updateFeeAssignmentRecord,
} from "../../features/fees/feesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { feesService } from "../../services/fees/feesService";
import { studentService } from "../../services/students/studentService";

const buildInitialState = () => ({
  studentId: "",
  feeStructureId: "",
  assignmentLabel: "",
  academicYear: "",
  billingCycle: "term",
  assignedOn: "",
  dueDate: "",
  remarks: "",
  status: "active",
  feeItems: mapFeeItemsForForm(),
});

const validateAssignmentForm = (formState) => {
  if (!formState.studentId || !formState.assignmentLabel || !formState.academicYear) {
    return "Student, assignment label, and academic year are required.";
  }

  if ((formState.feeItems ?? []).length === 0) {
    return "At least one fee head is required.";
  }

  if (
    formState.feeItems.some(
      (item) => !item.feeTypeName || Number(item.amount ?? 0) <= 0,
    )
  ) {
    return "Each fee item needs a name and an amount greater than zero.";
  }

  return "";
};

const FeeAssignmentFormPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { assignmentId } = useParams();
  const isEditing = Boolean(assignmentId);
  const { selectedRecord, detailStatus, mutationStatus, error } = useAppSelector(
    (state) => state.fees.assignments,
  );
  const [studentOptions, setStudentOptions] = useState([]);
  const [structureOptions, setStructureOptions] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [formState, setFormState] = useState(buildInitialState);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [studentsResponse, structuresResponse] = await Promise.all([
          studentService.getStudents({
            page: 1,
            limit: 100,
            status: "active",
          }),
          feesService.getStructures({
            page: 1,
            limit: 100,
            status: "active",
          }),
        ]);

        setStudentOptions(studentsResponse.students ?? []);
        setStructureOptions(structuresResponse.records ?? []);
      } finally {
        setLoadingOptions(false);
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    if (isEditing) {
      dispatch(fetchFeeAssignmentById(assignmentId));
    }

    return () => {
      dispatch(clearSelectedFeeAssignment());
    };
  }, [assignmentId, dispatch, isEditing]);

  useEffect(() => {
    if (!selectedRecord || !isEditing) {
      return;
    }

    setFormState({
      studentId: selectedRecord.studentId ?? "",
      feeStructureId: selectedRecord.feeStructureId ?? "",
      assignmentLabel: selectedRecord.assignmentLabel ?? "",
      academicYear: selectedRecord.academicYear ?? "",
      billingCycle: selectedRecord.billingCycle ?? "term",
      assignedOn: selectedRecord.assignedOn?.slice?.(0, 10) ?? "",
      dueDate: selectedRecord.dueDate?.slice?.(0, 10) ?? "",
      remarks: selectedRecord.remarks ?? "",
      status: selectedRecord.status ?? "active",
      feeItems: mapFeeItemsForForm(selectedRecord.feeItems),
    });
  }, [isEditing, selectedRecord]);

  const heroTitle = useMemo(
    () => (isEditing ? "Edit Fee Assignment" : "Assign Student Fee"),
    [isEditing],
  );

  const handleChange = (key, value) => {
    setFormState((currentState) => ({
      ...currentState,
      [key]: value,
    }));
  };

  const handleStructureChange = (structureId) => {
    const selectedStructure = structureOptions.find((item) => item.id === structureId);

    if (!selectedStructure) {
      handleChange("feeStructureId", "");
      return;
    }

    setFormState((currentState) => ({
      ...currentState,
      feeStructureId: structureId,
      assignmentLabel: selectedStructure.title ?? currentState.assignmentLabel,
      academicYear: selectedStructure.academicYear ?? currentState.academicYear,
      billingCycle: selectedStructure.billingCycle ?? currentState.billingCycle,
      dueDate: selectedStructure.dueDate?.slice?.(0, 10) ?? currentState.dueDate,
      status: selectedStructure.status ?? currentState.status,
      feeItems: mapFeeItemsForForm(selectedStructure.feeItems),
    }));
  };

  const handleSubmit = async () => {
    const nextError = validateAssignmentForm(formState);

    if (nextError) {
      setFormError(nextError);
      return;
    }

    setFormError("");

    try {
      if (isEditing) {
        await dispatch(
          updateFeeAssignmentRecord({
            assignmentId,
            payload: formState,
          }),
        ).unwrap();
      } else {
        await dispatch(createFeeAssignmentRecord(formState)).unwrap();
      }

      navigate(`${page.basePath}/assignments`);
    } catch {
      // The slice exposes the API error.
    }
  };

  if ((isEditing && detailStatus === "loading" && !selectedRecord) || loadingOptions) {
    return <FullScreenLoader message="Loading fee assignment..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={heroTitle}
        subtitle="Create a student-wise fee ledger using a saved structure or a custom finance breakdown."
        chipLabel={isEditing ? "Update assignment" : "New assignment"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}
      {formError ? <Alert severity="warning">{formError}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 4 }}>
        <Stack spacing={2.5}>
          <Stack spacing={0.5}>
            <Typography variant="h6">Assignment details</Typography>
            <Typography variant="body2" color="text.secondary">
              Link the fee plan to a student first, then confirm the billing cycle, dates, and remarks.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              select
              label="Student"
              value={formState.studentId}
              onChange={(event) => handleChange("studentId", event.target.value)}
            >
              {studentOptions.map((student) => (
                <MenuItem key={student.id} value={student.id}>
                  {student.basicProfile?.firstName} {student.basicProfile?.lastName} | {student.academicInfo?.admissionNumber}
                </MenuItem>
              ))}
            </FormTextField>
            <FormTextField
              select
              label="Fee Structure"
              value={formState.feeStructureId}
              onChange={(event) => handleStructureChange(event.target.value)}
            >
              <MenuItem value="">Custom assignment</MenuItem>
              {structureOptions.map((structure) => (
                <MenuItem key={structure.id} value={structure.id}>
                  {structure.title} | {structure.className}
                  {structure.section ? ` (${structure.section})` : ""}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
            <FormTextField
              label="Assignment Label"
              value={formState.assignmentLabel}
              onChange={(event) => handleChange("assignmentLabel", event.target.value)}
            />
            <FormTextField
              label="Academic Year"
              value={formState.academicYear}
              onChange={(event) => handleChange("academicYear", event.target.value)}
            />
            <FormTextField
              select
              label="Billing Cycle"
              value={formState.billingCycle}
              onChange={(event) => handleChange("billingCycle", event.target.value)}
            >
              {feeBillingCycleOptions.map((option) => (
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
              onChange={(event) => handleChange("assignedOn", event.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <FormTextField
              type="date"
              label="Due Date"
              value={formState.dueDate}
              onChange={(event) => handleChange("dueDate", event.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <FormTextField
              select
              label="Status"
              value={formState.status}
              onChange={(event) => handleChange("status", event.target.value)}
            >
              {feeStatusOptions.filter((option) => option.value).map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>

          <FormTextField
            label="Remarks"
            value={formState.remarks}
            onChange={(event) => handleChange("remarks", event.target.value)}
            multiline
            minRows={3}
          />
        </Stack>
      </Paper>

      <FeeItemsEditor
        items={formState.feeItems}
        onChange={(feeItems) => handleChange("feeItems", feeItems)}
      />

      <Paper sx={{ p: 2.5, borderRadius: 4 }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} justifyContent="flex-end">
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => navigate(`${page.basePath}/assignments`)}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={mutationStatus === "loading"}
          >
            {mutationStatus === "loading"
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Assignment"}
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default FeeAssignmentFormPage;
