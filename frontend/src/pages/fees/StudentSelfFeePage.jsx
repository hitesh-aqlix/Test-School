import { useEffect } from "react";
import { Alert, Stack } from "@mui/material";

import FullScreenLoader from "../../components/common/FullScreenLoader";
import PageHero from "../../components/common/PageHero";
import FeeLedgerView from "../../features/fees/components/FeeLedgerView";
import { fetchMyFeeLedger } from "../../features/fees/feesSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";

const StudentSelfFeePage = ({ page }) => {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.fees.selfLedger);

  useEffect(() => {
    dispatch(fetchMyFeeLedger());
  }, [dispatch]);

  if (status === "loading" && !data) {
    return <FullScreenLoader message="Loading your fee ledger..." />;
  }

  return (
    <Stack spacing={3}>
      <PageHero
        eyebrow={page.section}
        title={page.title}
        subtitle={page.description}
        chipLabel="Student portal finance"
      />

      {error ? <Alert severity="error">{error}</Alert> : null}

      <FeeLedgerView
        ledger={data}
        emptyMessage="No fee ledger is linked to your student account yet."
      />
    </Stack>
  );
};

export default StudentSelfFeePage;
