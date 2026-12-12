import { useState } from "react";
import { useAuthContext } from "./useAuthContext";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL } from "../utils/api";

export const useSignup = () => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { dispatch } = useAuthContext();
  const { showToast } = useToast();

  const signup = async (name, email, password, inviteCode) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/signup`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, email, password, inviteCode }),
      });

      const json = await response.json();
      if (!response.ok) {
        const msg = json.error || 'Signup failed';
        setIsLoading(false);
        setError(msg);
        showToast({ type: 'error', title: 'Sign Up Failed', message: msg });
        return;
      }

      localStorage.setItem('user', JSON.stringify(json));
      dispatch({ type: 'LOGIN', payload: json });
      setIsLoading(false);
      showToast({
        type: 'success',
        title: 'Account Created',
        message: `Welcome aboard, ${json.name || json.email}`,
      });
    } catch {
      const msg = 'Could not connect to the authentication server.';
      setIsLoading(false);
      setError(msg);
      showToast({ type: 'error', title: 'Network Error', message: msg });
    }
  };

  return { signup, isLoading, error };
};

export default useSignup;
