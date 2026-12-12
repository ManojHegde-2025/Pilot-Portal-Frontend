import { useAuthContext } from "./useAuthContext";
import { useFlightLogsContext } from "./UseFlightLogsContext";

export const useLogout = () => {
  const { dispatch } = useAuthContext();
  const { dispatch: flightLogsDispatch } = useFlightLogsContext();

  const logout = () => {
    localStorage.removeItem('user');
    dispatch({ type: 'LOGOUT' });
    flightLogsDispatch({ type: 'SET_FLIGHTLOGS', payload: null });
  };

  return { logout };
};
