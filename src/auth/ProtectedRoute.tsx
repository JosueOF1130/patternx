import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute() {
  const { user, profile, loading, signOut } = useAuth();
  if (loading) return <p>Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!profile) {
    return (
      <main className="auth">
        <div className="page auth__stack">
          <p>This account doesn't have access. Ask your admin.</p>
          <button className="button" onClick={signOut}>Log out</button>
        </div>
      </main>
    );
  }
  return <Outlet />;
}