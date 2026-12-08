import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./auth/ProtectedRoute";
import AppShell from "./components/AppShell";
import Login from "./pages/Login";
import Signup from "./pages/SignUp";
import Leads from "./pages/Leads";
import LeadDetail from "./pages/LeadDetail";
import Placeholder from "./pages/Placeholder";

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Signed-in only, inside the nav shell. Add new views here */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Placeholder title="Dashboard" />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/leads/:id" element={<LeadDetail />} />
          <Route path="/callbacks" element={<Placeholder title="Callbacks" />} />
          <Route path="/team" element={<Placeholder title="Team" />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/leads" replace />} />
    </Routes>
  );
}