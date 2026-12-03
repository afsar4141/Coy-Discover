import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  clearToken, fetchMe, getToken, loginRequest, logoutRequest, setToken, signupRequest,
} from "../../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = checking saved session

  useEffect(() => {
    if (!getToken()) { setUser(null); return; }
    fetchMe()
      .then(setUser)
      .catch(() => { clearToken(); setUser(null); });
  }, []);

  const startSession = useCallback(({ token, user: u }) => {
    setToken(token);
    setUser(u);
  }, []);

  const value = useMemo(() => ({
    user,
    login: async (email, password) => startSession(await loginRequest(email, password)),
    signup: async (data) => startSession(await signupRequest(data)),
    logout: async () => {
      try { await logoutRequest(); } catch { /* token may already be invalid */ }
      clearToken();
      setUser(null);
    },
  }), [user, startSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
