import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./auth/ProtectedRoute";
import AppShell from "./components/AppShell";
import Login from "./pages/Login";
import Leads from "./pages/Leads";
import LeadDetail from "./pages/LeadDetail";
import Team from "./pages/Team";
import Home from "./pages/Home";
import Account from "./pages/Account";
import AdminOnly from "./auth/AdminOnly";
import ImportLeads from "./pages/ImportLeads";



export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />

      {/* Signed-in only, inside the nav shell. Add new views here */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/home" element={<Home />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/leads/:id" element={<LeadDetail />} />
          <Route path="/team" element={<Team />} />
          <Route path="/account" element={ <Account/>} />
          <Route path="/team/:memberId" element={<Team />} />
          {/* // routes */}
          <Route path="/leads/import" element={<AdminOnly><ImportLeads /></AdminOnly>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}