import { useEffect } from "react";

import { clearAccessToken } from "../services/http/apiClient";
import { bootstrapSession, clearSession } from "../features/auth/authSlice";
import { useAppDispatch } from "../hooks/useRedux";
import { AUTH_EXPIRED_EVENT } from "../utils/authEvents";

const AppBootstrap = ({ children }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(bootstrapSession());
  }, [dispatch]);

  useEffect(() => {
    const handleAuthExpired = () => {
      clearAccessToken();
      dispatch(clearSession());
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);

    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    };
  }, [dispatch]);

  return children;
};

export default AppBootstrap;

