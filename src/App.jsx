
import './App.css'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Navbar from '../Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Events from './pages/Events.jsx'
import Calendar from './pages/Calendar.jsx'
import News from './pages/News.jsx'
import Dashboard from './pages/Dashboard.jsx'
import UserManagement from './pages/UserManagement.jsx'
import OrganizationManagement from './pages/OrganizationManagement.jsx'
import RoomManagement from './pages/RoomManagement.jsx'
import ReservationManagement from './pages/ReservationManagement.jsx'
import EventManagement from './pages/EventManagement.jsx'
import EventRegistration from './pages/EventRegistration.jsx'
import AttendanceManagement from './pages/AttendanceManagement.jsx'

function AppLayout() {
  const location = useLocation();

  const adminRoles = ["admin", "professor"];

  const officerRoles = [
    "admin",
    "professor",
    "organization_officer"
  ];

  return (
    <>
      {location.pathname !== "/login" && <Navbar />}

      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/events" element={<Events />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/news" element={<News />} />

        {/* All Logged-in Users */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/event-registration"
          element={
            <ProtectedRoute>
              <EventRegistration />
            </ProtectedRoute>
          }
        />

        {/* Administrator and Professor Only */}
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={adminRoles}>
              <UserManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/rooms"
          element={
            <ProtectedRoute allowedRoles={adminRoles}>
              <RoomManagement />
            </ProtectedRoute>
          }
        />

        {/* Administrator, Professor and Organization Officer */}
        <Route
          path="/organizations"
          element={
            <ProtectedRoute allowedRoles={officerRoles}>
              <OrganizationManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reservations"
          element={
            <ProtectedRoute allowedRoles={officerRoles}>
              <ReservationManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/event-management"
          element={
            <ProtectedRoute allowedRoles={officerRoles}>
              <EventManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/attendance-management"
          element={
            <ProtectedRoute allowedRoles={officerRoles}>
              <AttendanceManagement />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}

export default App