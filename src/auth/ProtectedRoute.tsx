import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

// Wrap every signed-in view with this. Add role checks here later (admin vs rep).
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading…</p>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}