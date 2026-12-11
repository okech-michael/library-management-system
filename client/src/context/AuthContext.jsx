import { createContext, useContext, useMemo, useState } from "react";

export const AUTH_TOKEN_KEY = "library_access_token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    window.localStorage.getItem(AUTH_TOKEN_KEY),
  );

  const value = useMemo(
    () => ({
      token,
      saveToken: (nextToken) => {
        window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
        setToken(nextToken);
      },
      logout: () => {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        setToken(null);
      },
    }),
    [token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
