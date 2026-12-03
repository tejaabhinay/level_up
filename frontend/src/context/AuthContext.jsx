import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./contexts";
import { readSession, saveSession, clearSession } from "../session";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  useEffect(() => {
    const sync = () => setSession(readSession());
    // "storage" fires when another tab logs in or out
    window.addEventListener("auth:changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("auth:changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const login = useCallback((token, user) => saveSession(token, user), []);
  const logout = useCallback(() => clearSession(), []);

  const value = useMemo(() => ({ ...session, login, logout }), [session, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
