import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import RoleRoute from './routes/RoleRoute';

import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

import AdminDashboard from './pages/Admin/AdminDashboard';
import DoctorManagement from './pages/Admin/DoctorManagement';

import DoctorDashboard from './pages/Doctor/DoctorDashboard';
import DoctorAppointments from './pages/Doctor/DoctorAppointments';

import PatientDashboard from './pages/Patient/PatientDashboard';
import BookAppointment from './pages/Patient/BookAppointment';
import PatientProfile from './pages/Patient/PatientProfile';

import ReceptionistDashboard from './pages/Receptionist/ReceptionistDashboard';
import AppointmentGrid from './pages/Receptionist/AppointmentGrid';

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin */}
        <Route path="/admin" element={<RoleRoute allowedRoles={['admin']}><AdminDashboard /></RoleRoute>} />
        <Route path="/admin/doctors" element={<RoleRoute allowedRoles={['admin']}><DoctorManagement /></RoleRoute>} />

        {/* Doctor */}
        <Route path="/doctor" element={<RoleRoute allowedRoles={['doctor']}><DoctorDashboard /></RoleRoute>} />
        <Route path="/doctor/appointments" element={<RoleRoute allowedRoles={['doctor']}><DoctorAppointments /></RoleRoute>} />

        {/* Patient */}
        <Route path="/patient" element={<RoleRoute allowedRoles={['patient']}><PatientDashboard /></RoleRoute>} />
        <Route path="/patient/book" element={<RoleRoute allowedRoles={['patient']}><BookAppointment /></RoleRoute>} />
        <Route path="/patient/profile" element={<RoleRoute allowedRoles={['patient']}><PatientProfile /></RoleRoute>} />

        {/* Receptionist */}
        <Route path="/receptionist" element={<RoleRoute allowedRoles={['receptionist']}><ReceptionistDashboard /></RoleRoute>} />
        <Route path="/receptionist/appointments" element={<RoleRoute allowedRoles={['receptionist']}><AppointmentGrid /></RoleRoute>} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
