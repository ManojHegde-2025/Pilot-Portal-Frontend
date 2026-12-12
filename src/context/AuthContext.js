import { createContext, useReducer, useCallback } from "react";

export const AuthContext = createContext();

export const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return { user: action.payload };
    case 'UPDATE_USER':
      return {
        user: state.user ? { ...state.user, ...action.payload } : null,
      };
    case 'LOGOUT':
      return { user: null };
    default:
      return state;
  }
};

const initAuthState = () => {
  try {
    const raw = localStorage.getItem('user');
    return { user: raw ? JSON.parse(raw) : null };
  } catch {
    return { user: null };
  }
};

export const AuthContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, undefined, initAuthState);

  const updateUser = useCallback((patch) => {
    dispatch({ type: 'UPDATE_USER', payload: patch });
    try {
      const raw = localStorage.getItem('user');
      const current = raw ? JSON.parse(raw) : state.user;
      if (current) {
        localStorage.setItem('user', JSON.stringify({ ...current, ...patch }));
      }
    } catch {
      // Ignore storage write failures cleanly
    }
  }, [state.user]);

  return (
    <AuthContext.Provider value={{ ...state, dispatch, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
