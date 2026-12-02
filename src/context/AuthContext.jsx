import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { apiFetch, DEMO_ACCOUNTS, isDemoMode, resetDemoDatabase } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const demoMode = isDemoMode();

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem("LoginToken");
    if (!token) {
      setUser(null);
      setRole("");
      setLoading(false);
      return null;
    }
    try {
      setLoading(true);
      const data = await apiFetch("/user/user-info", { method: "GET" });
      if (data?.status === "success" && data?.data) {
        setUser(data.data);
        setRole(data.data.role || "");
        return data.data;
      }
      localStorage.removeItem("LoginToken");
      setUser(null);
      setRole("");
      return null;
    } catch {
      setUser(null);
      setRole("");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = useCallback(async ({ email, password, isQuickDemo = false }) => {
    const result = await apiFetch("/user/login", {
      method: "POST",
      body: JSON.stringify({ email, password, isQuickDemo }),
    });
    if (result?.status === "success" && result?.data?.token) {
      localStorage.setItem("LoginToken", result.data.token);
      if (result.data.user) {
        flushSync(() => {
          setUser(result.data.user);
          setRole(result.data.user.role || "");
          setLoading(false);
        });
      } else {
        await fetchUser();
      }
    }
    return result;
  }, [fetchUser]);

  const switchDemoRole = useCallback(
    async (accountEmail) => {
      const target =
        DEMO_ACCOUNTS.find((a) => a.email === accountEmail) || DEMO_ACCOUNTS[0];
      return login({ email: target.email, password: "", isQuickDemo: true });
    },
    [login]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("LoginToken");
    setUser(null);
    setRole("");
  }, []);

  const resetDemo = useCallback(async () => {
    resetDemoDatabase();
    if (user?.email) {
      await switchDemoRole(user.email);
    }
  }, [user, switchDemoRole]);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        isAuthenticated: Boolean(user),
        isDemoMode: demoMode,
        demoAccounts: DEMO_ACCOUNTS,
        login,
        switchDemoRole,
        logout,
        refreshUser: fetchUser,
        resetDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
