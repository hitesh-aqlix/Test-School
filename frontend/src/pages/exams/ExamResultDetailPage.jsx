import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Stack } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import ExamResultView from "../../features/exams/components/ExamResultView";
import {
  clearExamResultDetail,
  fetchExamResultById,
} from "../../features/exams/examsSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const ExamResultDetailPage = ({ page }) => {
  const { resultId } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { data, status, error } = useAppSelector((state) => state.exams.resultDetail);
  const isSelfView = page.allowedRoles?.includes("student") ?? false;

  useEffect(() => {
    dispatch(fetchExamResultById({ resultId, selfOnly: isSelfView }));

    return () => {
      dispatch(clearExamResultDetail());
    };
  }, [dispatch, isSelfView, resultId]);

  if (status === "loading" && !data) {
    return <FullScreenLoader message="Loading exam result..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={data?.result?.examName ?? page.title}
        subtitle={data?.result?.student?.studentName ?? page.description}
        chipLabel={data?.result?.examTypeName ?? "Result detail"}
      />

      <Stack direction="row" spacing={1.25}>
        <Button variant="outlined" onClick={() => navigate(page.basePath)}>
          Back
        </Button>
      </Stack>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <ExamResultView
        data={data}
        emptyMessage="The requested result could not be loaded."
      />
    </Stack>
  );
};

export default ExamResultDetailPage;
