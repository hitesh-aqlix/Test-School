import { useEffect, useMemo, useState } from "react";
import { Alert, Button, MenuItem, Paper, Stack, Typography } from "@mui/material";

import PageHero from "../../components/common/PageHero";
import FormTextField from "../../components/forms/FormTextField";
import FullScreenLoader from "../../components/common/FullScreenLoader";
import MarksEntryTable from "../../features/exams/components/MarksEntryTable";
import {
  fetchMarksRegister,
  saveMarksRegister,
  setMarksRegisterScheduleId,
} from "../../features/exams/examsSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { examsService } from "../../services/exams/examsService";

const MarksEntryPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { scheduleId, data, status, saveStatus, error } = useAppSelector(
    (state) => state.exams.marksRegister,
  );
  const [scheduleOptions, setScheduleOptions] = useState([]);
  const [optionsStatus, setOptionsStatus] = useState("idle");
  const [rosterDraft, setRosterDraft] = useState([]);

  useEffect(() => {
    let active = true;

    const loadOptions = async () => {
      setOptionsStatus("loading");

      try {
        const result = await examsService.getSchedules({
          limit: 50,
        });

        if (active) {
          setScheduleOptions(result.records);
          setOptionsStatus("succeeded");
        }
      } catch {
        if (active) {
          setOptionsStatus("failed");
        }
      }
    };

    loadOptions();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (scheduleId) {
      dispatch(fetchMarksRegister(scheduleId));
    }
  }, [dispatch, scheduleId]);

  useEffect(() => {
    setRosterDraft(data?.roster ?? []);
  }, [data]);

  const selectedSchedule = useMemo(
    () => scheduleOptions.find((item) => item.id === scheduleId) ?? data?.schedule ?? null,
    [data?.schedule, scheduleId, scheduleOptions],
  );

  const handleCellChange = ({ studentId, subjectKey, field, value }) => {
    setRosterDraft((current) =>
      current.map((student) =>
        student.studentId === studentId
          ? {
              ...student,
              subjectResults: student.subjectResults.map((subject) =>
                (subject.subjectCode || subject.subjectName) === subjectKey
                  ? {
                      ...subject,
                      [field]: field === "obtainedMarks" ? value : value,
                    }
                  : subject,
              ),
            }
          : student,
      ),
    );
  };

  const handleSave = async (nextStatus) => {
    if (!scheduleId) {
      return;
    }

    try {
      await dispatch(
        saveMarksRegister({
          scheduleId,
          payload: {
            status: nextStatus,
            entries: rosterDraft.map((student) => ({
              studentId: student.studentId,
              subjectResults: student.subjectResults.map((subject) => ({
                subjectName: subject.subjectName,
                subjectCode: subject.subjectCode,
                obtainedMarks:
                  subject.obtainedMarks === "" ? null : subject.obtainedMarks,
                attendanceStatus: subject.attendanceStatus,
                grade: subject.grade,
                remarks: subject.remarks,
              })),
            })),
          },
        }),
      ).unwrap();
    } catch {
      // Slice exposes API errors.
    }
  };

  if (status === "loading" && !data && scheduleId) {
    return <FullScreenLoader message="Loading marks register..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel={selectedSchedule?.examName ?? "Marks register"}
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", lg: "center" }}
        >
          <Stack spacing={0.5}>
            <Typography variant="h6">Marks register selection</Typography>
            <Typography variant="body2" color="text.secondary">
              Choose an exam schedule, then update marks only for the subjects visible to your role.
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={1.25} flexWrap="wrap" useFlexGap>
            <FormTextField
              select
              label="Exam Schedule"
              value={scheduleId}
              onChange={(event) =>
                dispatch(setMarksRegisterScheduleId(event.target.value))
              }
              sx={{ minWidth: { xs: "100%", md: 360 } }}
            >
              <MenuItem value="">
                {optionsStatus === "loading" ? "Loading schedules..." : "Select a schedule"}
              </MenuItem>
              {scheduleOptions.map((option) => (
                <MenuItem key={option.id} value={option.id}>
                  {option.examName} | {option.className} ({option.section})
                </MenuItem>
              ))}
            </FormTextField>
          </Stack>
        </Stack>
      </Paper>

      {data?.summary ? (
        <Paper sx={{ p: { xs: 2.25, md: 3 }, borderRadius: 4 }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} flexWrap="wrap" useFlexGap>
            <Typography variant="body2" color="text.secondary">
              Total students: {data.summary.totalStudents}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Entered results: {data.summary.enteredResults}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Finalized: {data.summary.finalizedResults}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Published: {data.summary.publishedResults}
            </Typography>
          </Stack>
        </Paper>
      ) : null}

      {scheduleId ? (
        <MarksEntryTable roster={rosterDraft} onChange={handleCellChange} />
      ) : (
        <Paper sx={{ p: 3, borderRadius: 4 }}>
          <Typography variant="body2" color="text.secondary">
            Select an exam schedule to open the marks register.
          </Typography>
        </Paper>
      )}

      {scheduleId ? (
        <Paper sx={{ p: { xs: 2, md: 2.5 }, borderRadius: 4 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.25}
            justifyContent="flex-end"
          >
            <Button
              variant="outlined"
              onClick={() => handleSave("draft")}
              disabled={saveStatus === "loading"}
            >
              Save Draft
            </Button>
            <Button
              variant="outlined"
              onClick={() => handleSave("finalized")}
              disabled={saveStatus === "loading"}
            >
              Finalize
            </Button>
            <Button
              variant="contained"
              onClick={() => handleSave("published")}
              disabled={saveStatus === "loading"}
            >
              {saveStatus === "loading" ? "Saving..." : "Publish Results"}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </Stack>
  );
};

export default MarksEntryPage;
