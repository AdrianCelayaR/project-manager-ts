"use client";

import { useState, useEffect, useCallback } from "react";
import { logoutAndRedirect } from "@/_lib/auth/logout-client";

interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(() => {
    return fetch("/api/auth/me")
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const logout = useCallback(async () => {
    await logoutAndRedirect();
    setUser(null);
  }, []);

  return { user, loading, logout, refetch: fetchUser };
}
