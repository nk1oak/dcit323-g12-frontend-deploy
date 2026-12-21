import { createContext, useEffect, useState, type ReactNode } from "react";
import {
  loginRequest, registerRequest, meRequest, logoutRequest, setAuthToken,
  type AuthUser, type RegisterInput,
} from "../api/auth";

const TOKEN_KEY = "g12_token";

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

function readToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
function saveToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* storage unavailable: stay logged in for this visit only */ }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // On page load: if a token was saved, check it is still valid
  useEffect(() => {
    const token = readToken();
    if (!token) { setLoading(false); return; }
    setAuthToken(token);
    meRequest()
      .then(setUser)
      .catch(() => { saveToken(null); setAuthToken(null); })
      .finally(() => setLoading(false));
  }, []);

  function startSession(token: string, nextUser: AuthUser) {
    saveToken(token);
    setAuthToken(token);
    setUser(nextUser);
  }

  async function login(email: string, password: string) {
    const { token, user } = await loginRequest(email, password);
    startSession(token, user);
  }

  async function register(input: RegisterInput) {
    const { token, user } = await registerRequest(input);
    startSession(token, user);
  }

  async function logout() {
    try { await logoutRequest(); } catch { /* log out locally even if the server call fails */ }
    saveToken(null);
    setAuthToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
