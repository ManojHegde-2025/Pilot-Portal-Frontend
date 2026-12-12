import { useAuthContext } from "./useAuthContext";
import { useFlightLogsContext } from "./UseFlightLogsContext";
import { useToast } from "../context/ToastContext";

export const useLogout = () => {
  const { dispatch } = useAuthContext();
  const { dispatch: flightLogsDispatch } = useFlightLogsContext();
  const { showToast } = useToast();

  const logout = () => {
    localStorage.removeItem('user');
    dispatch({ type: 'LOGOUT' });
    flightLogsDispatch({ type: 'SET_FLIGHTLOGS', payload: null });
    showToast({
      type: 'info',
      title: 'Signed Out',
      message: 'Your session has ended safely.',
    });
  };

  return { logout };
};
