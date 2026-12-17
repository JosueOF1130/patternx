import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./auth/ProtectedRoute";
import AppShell from "./components/AppShell";
import Login from "./pages/Login";
import Signup from "./pages/SignUp";
import Leads from "./pages/Leads";
import LeadDetail from "./pages/LeadDetail";
import Placeholder from "./pages/Placeholder";
import Team from "./pages/Team";
import Home from "./pages/Home";
import Account from "./pages/Account";

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Signed-in only, inside the nav shell. Add new views here */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/home" element={<Home />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/leads/:id" element={<LeadDetail />} />
          <Route path="/team" element={<Team />} />
          <Route path="/account" element={ <Account/>} />
          <Route path="/team/:memberId" element={<Team />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}