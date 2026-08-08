import { Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
/* Auth Pages */
import LoginPage from "./pages/authencation/Loginpage";
import ForgotPassword from "./pages/authencation/ForgetPassword";
import ResendCode from "./pages/authencation/ResendCode";
import NewPassword from "./pages/authencation/NewPassword";

/* Dashboard Pages */
import MainLayout from "./components/MainLayout";
import Dashboard from "./pages/dashboard/Dashboard/Dashboard";
import AllTickets from "./pages/dashboard/Dashboard/AllTickets";
import MyTickets from "./pages/dashboard/MyTickets/MyTickets";
import NewTicket from "./pages/dashboard/NewTicket/NewTicket";
import ViewProfile from "./pages/dashboard/ViewProfile";
import Settings from "./pages/dashboard/Settings/Settings";
import NotificationsSection from "./pages/dashboard/Notification/Notifications";
import TicketDetails from "./pages/dashboard/MyTickets/TicketDetails";
import AssignedToMe from "./pages/dashboard/AssignedToMe/AssignedToMe";
import TaskDetails from "./pages/dashboard/AssignedToMe/TaskDetails";
import SLADashboard from "./pages/dashboard/SLADashboard";
import Reports from "./pages/dashboard/Reports";

/* Error Pages */
import NotFound from "./pages/NotFound";

import "./App.css";

function App() {
  return (
    <ToastProvider>
      <ScrollToTop /> 
      <Routes>
        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Public Routes (No Auth Required) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/resend-code" element={<ResendCode />} />
        <Route path="/new-password" element={<NewPassword />} />

        {/* Protected Routes (Auth Required) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/all-tickets" element={<AllTickets />} />
            <Route path="/my-tickets" element={<MyTickets />} />
            <Route path="/ticket/:id" element={<TicketDetails />} />
            <Route path="/new-ticket" element={<NewTicket />} />
            <Route path="/profile" element={<ViewProfile />} />
            <Route path="/notifications" element={<NotificationsSection />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/assigned" element={<AssignedToMe />} />
            <Route path="/task/:id" element={<TaskDetails />} />
            <Route path="/sla" element={<SLADashboard />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
        </Route>

        {/* 404 Page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ToastProvider>
  );
}

export default App;