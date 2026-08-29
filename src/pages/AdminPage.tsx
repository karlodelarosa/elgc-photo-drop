import { useState } from "react";
import { AdminLogin } from "../features/admin/AdminLogin";
import { AdminDashboard } from "../features/admin/AdminDashboard";

const STORAGE_KEY = "photo_drop_admin_token";

export function AdminPage() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(STORAGE_KEY));

  const handleLogin = (newToken: string) => {
    sessionStorage.setItem(STORAGE_KEY, newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setToken(null);
  };

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-cream-dark/40">
      {token ? (
        <AdminDashboard token={token} onUnauthorized={handleLogout} onLogout={handleLogout} />
      ) : (
        <AdminLogin onSuccess={handleLogin} />
      )}
    </div>
  );
}
