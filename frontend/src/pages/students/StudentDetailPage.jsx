import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import KeyboardBackspaceRoundedIcon from "@mui/icons-material/KeyboardBackspaceRounded";
import PersonOffRoundedIcon from "@mui/icons-material/PersonOffRounded";
import PublishedWithChangesRoundedIcon from "@mui/icons-material/PublishedWithChangesRounded";
import { Alert, Button, Chip, Paper, Stack, Typography } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import AppDialog from "../../components/dialogs/AppDialog";
import {
  canDeleteStudents,
  canEditStudents,
} from "../../features/students/studentAccess";
import StudentProfileTabs from "../../features/students/components/StudentProfileTabs";
import StudentStatusChip from "../../features/students/components/StudentStatusChip";
import {
  clearSelectedStudent,
  clearStudentError,
  deactivateStudentRecord,
  fetchMyStudentProfile,
  fetchStudentById,
  updateStudentRecordStatus,
} from "../../features/students/studentsSlice";
import useAuth from "../../hooks/useAuth";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { formatFullName, titleCase } from "../../utils/formatting";

const StudentDetailPage = ({ page }) => {
  const { studentId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const {
    selectedStudent,
    selfProfile,
    detailStatus,
    mutationStatus,
    error,
  } = useAppSelector((state) => state.students);
  const isSelfView = Boolean(page?.selfProfile);
  const viewedStudent = isSelfView
    ? selfProfile
    : selectedStudent?.id === studentId
      ? selectedStudent
      : null;

  useEffect(() => {
    dispatch(clearStudentError());

    if (isSelfView) {
      dispatch(fetchMyStudentProfile());
      return undefined;
    }

    if (studentId) {
      dispatch(fetchStudentById(studentId));
    }

    return () => {
      dispatch(clearSelectedStudent());
    };
  }, [dispatch, isSelfView, studentId]);

  if (detailStatus === "loading" && !viewedStudent) {
    return <FullScreenLoader message="Loading student profile..." />;
  }

  if (!viewedStudent) {
    return (
      <Stack spacing={3}>
        <PageHero
          eyebrow={page.section}
          title={page.title}
          subtitle={page.description}
          chipLabel={isSelfView ? "Student portal" : "Student management"}
        />
        <Alert severity="warning">
          The requested student record could not be loaded.
        </Alert>
      </Stack>
    );
  }

  const fullName = formatFullName(
    viewedStudent.basicProfile?.firstName,
    viewedStudent.basicProfile?.middleName,
    viewedStudent.basicProfile?.lastName,
  );
  const subheadline = isSelfView
    ? "Review your academic profile, guardians, emergency details, documents, and school record history."
    : `Admission #${viewedStudent.academicInfo?.admissionNumber} | ${viewedStudent.academicInfo?.className} ${viewedStudent.academicInfo?.section ? `(${viewedStudent.academicInfo.section})` : ""}`;

  const handleDeactivate = async () => {
    try {
      await dispatch(deactivateStudentRecord(viewedStudent.id)).unwrap();
      setDeactivateOpen(false);
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  const handleReactivate = async () => {
    try {
      await dispatch(
        updateStudentRecordStatus({
          studentId: viewedStudent.id,
          payload: {
            status: "active",
            studentStatus:
              viewedStudent.studentStatus === "inactive"
                ? "enrolled"
                : viewedStudent.studentStatus,
          },
        }),
      ).unwrap();
    } catch {
      // The slice already captures and exposes the API error.
    }
  };

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={fullName}
        subtitle={subheadline}
        chipLabel={isSelfView ? "My student profile" : `${titleCase(user.role)} access`}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 5 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={`Roll no: ${viewedStudent.academicInfo?.rollNumber || "N/A"}`} />
            <StudentStatusChip value={viewedStudent.status} />
            <StudentStatusChip
              value={viewedStudent.studentStatus}
              variant="outlined"
            />
          </Stack>

          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
            {!isSelfView ? (
              <Button
                variant="text"
                startIcon={<KeyboardBackspaceRoundedIcon />}
                onClick={() => navigate(page.basePath)}
              >
                Back to list
              </Button>
            ) : null}
            {!isSelfView && canEditStudents(user) ? (
              <Button
                variant="outlined"
                startIcon={<EditRoundedIcon />}
                onClick={() => navigate(`${page.basePath}/${viewedStudent.id}/edit`)}
              >
                Edit profile
              </Button>
            ) : null}
            {!isSelfView &&
            canEditStudents(user) &&
            viewedStudent.status === "inactive" ? (
              <Button
                variant="outlined"
                color="success"
                startIcon={<PublishedWithChangesRoundedIcon />}
                disabled={mutationStatus === "loading"}
                onClick={handleReactivate}
              >
                Reactivate
              </Button>
            ) : null}
            {!isSelfView &&
            canDeleteStudents(user) &&
            viewedStudent.status !== "inactive" ? (
              <Button
                variant="contained"
                color="error"
                startIcon={<PersonOffRoundedIcon />}
                disabled={mutationStatus === "loading"}
                onClick={() => setDeactivateOpen(true)}
              >
                Deactivate
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Paper>

      <StudentProfileTabs student={viewedStudent} isSelfView={isSelfView} />

      <AppDialog
        open={deactivateOpen}
        title="Deactivate student record?"
        description="This will mark the student as inactive while preserving profile, document, and audit history."
        confirmText={mutationStatus === "loading" ? "Deactivating..." : "Deactivate"}
        confirmColor="error"
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleDeactivate}
      >
        <Typography variant="body2">
          {fullName} will no longer appear as an active student.
        </Typography>
      </AppDialog>
    </Stack>
  );
};

export default StudentDetailPage;
