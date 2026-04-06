import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Alert, Stack } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import FeeLedgerView from "../../features/fees/components/FeeLedgerView";
import { fetchStudentFeeLedger } from "../../features/fees/feesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const StudentFeeLedgerPage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { studentId } = useParams();
  const { data, status, error } = useAppSelector((state) => state.fees.ledger);

  useEffect(() => {
    dispatch(fetchStudentFeeLedger(studentId));
  }, [dispatch, studentId]);

  if (status === "loading" && !data) {
    return <FullScreenLoader message="Loading student fee ledger..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title="Student Fee Ledger"
        subtitle="Review assignment history, outstanding balances, and payment receipts for the selected student."
        chipLabel="Ledger view"
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <FeeLedgerView
        ledger={data}
        emptyMessage="No fee ledger is available for the selected student."
      />
    </Stack>
  );
};

export default StudentFeeLedgerPage;
