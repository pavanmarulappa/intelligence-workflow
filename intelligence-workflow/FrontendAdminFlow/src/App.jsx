import { Routes, Route, Navigate } from "react-router-dom";

/* Auth */
import Login from "./pages/authencation/AdminLogin";

/* Layout */
import MainLayout from "./pages/Dashboard/MainLayout";

import ScrollToTop from './components/ScrollToTop';
import { ToastProvider } from './components/toast'; // Import ToastProvider

/* Pages */
import Dashboard from "./pages/Dashboard/Dashboard";
import AdminProfile from "./pages/Dashboard/AdminProfile";
import Usermanagement from "./pages/Dashboard/Usermanagement";
import TicketManagement from "./pages/Dashboard/TicketManagement";
import TeamManagement from "./pages/Dashboard/TeamManagement";
import Workflowmanagement from "./pages/Dashboard/Workflowmanagement";
import RolePermissionsManager from "./pages/Dashboard/RolePermissions";
import NotificationsPage from "./pages/Dashboard/Notifications";
import AdminSetting from "./pages/Dashboard/AdminSettings";
import Orchestration from "./pages/Dashboard/Orchestration";
import MonitoringAndAnalytics from "./pages/Dashboard/MonitoringAndAnalytics";
import Newworkflow from "./pages/Dashboard/Newworkflow";
import AiInsights from "./pages/Dashboard/AiInsights";

import "./App.css";

function App() {
  return (
    <>
      <ToastProvider /> {/* Add ToastProvider here */}
      <ScrollToTop />
      <Routes>
        {/* LOGIN */}
        <Route
          index
          element={<Navigate to="/login" />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        {/* DASHBOARD */}
        <Route
          path="/"
          element={<MainLayout />}
        >
          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          <Route
            path="profile"
            element={<AdminProfile />}
          />

          <Route
            path="users"
            element={<Usermanagement />}
          />

          <Route
            path="ticket"
            element={<TicketManagement />}
          />

          <Route
            path="team"
            element={<TeamManagement />}
          />

          <Route
            path="notification"
            element={<NotificationsPage />}
          />

          <Route
            path="work"
            element={<Workflowmanagement />}
          />

          <Route
            path="role"
            element={<RolePermissionsManager />}
          />

          <Route
            path="settings"
            element={<AdminSetting />}
          />
          
          <Route
            path="orchestration"
            element={<Orchestration />}
          />

          <Route
            path="M&A"
            element={<MonitoringAndAnalytics />}
          />

          <Route path="new-workflow" element={<Newworkflow />} />

          <Route path="ai" element={<AiInsights />} />
        </Route>

        {/* FALLBACK */}
        <Route
          path="*"
          element={<Navigate to="/login" />}
        />
      </Routes>
    </>
  );
}

export default App;
