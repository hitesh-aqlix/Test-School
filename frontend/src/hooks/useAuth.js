import { useAppSelector } from "./useRedux";

const useAuth = () =>
  useAppSelector((state) => ({
    user: state.auth.user,
    accessToken: state.auth.accessToken,
    status: state.auth.status,
    error: state.auth.error,
    isInitialized: state.auth.isInitialized,
    isAuthenticated: Boolean(state.auth.user),
  }));

export default useAuth;

