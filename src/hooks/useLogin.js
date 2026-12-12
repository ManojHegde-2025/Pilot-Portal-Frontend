import { useState } from "react";
import { useAuthContext } from "./useAuthContext";
import { useToast } from "../context/ToastContext";

export const useLogin = () => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { dispatch } = useAuthContext();
  const { showToast } = useToast();

  const login = async (email, password) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('https://pilot-portal-backend.onrender.com/api/user/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const json = await response.json();
      if (!response.ok) {
        const msg = json.error || 'Login failed';
        setIsLoading(false);
        setError(msg);
        showToast({ type: 'error', title: 'Login Failed', message: msg });
        return;
      }

      localStorage.setItem('user', JSON.stringify(json));
      dispatch({ type: 'LOGIN', payload: json });
      setIsLoading(false);
      showToast({
        type: 'success',
        title: 'Welcome back',
        message: `Signed in as ${json.email}`,
      });
    } catch {
      const msg = 'Could not connect to the authentication server.';
      setIsLoading(false);
      setError(msg);
      showToast({ type: 'error', title: 'Network Error', message: msg });
    }
  };

  return { login, isLoading, error };
};

export default useLogin;
