import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = {
  admin:        [{ label: 'Dashboard', to: '/admin' }],
  doctor:       [{ label: 'Dashboard', to: '/doctor' }],
  patient:      [{ label: 'Dashboard', to: '/patient' }, { label: 'Book', to: '/patient/book' }, { label: 'Profile', to: '/patient/profile' }],
  receptionist: [{ label: 'Dashboard', to: '/receptionist' }, { label: 'Appointments', to: '/receptionist/appointments' }],
};

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const links = navItems[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-blue-50'
    }`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-white shadow-md p-4 gap-2">
        <h1 className="text-xl font-bold text-blue-700 mb-6">HMS</h1>
        {links.map((l) => <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>)}
        <button onClick={handleLogout} className="mt-auto text-sm text-red-500 hover:text-red-700 text-left px-4 py-2">
          Logout
        </button>
      </aside>

      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between bg-white shadow px-4 py-3">
        <h1 className="text-lg font-bold text-blue-700">HMS</h1>
        <button onClick={() => setOpen(!open)} aria-label="Toggle menu" className="text-gray-700 focus:outline-none">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {open
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {open && (
        <div className="lg:hidden bg-white shadow-md px-4 py-2 flex flex-col gap-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>{l.label}</NavLink>
          ))}
          <button onClick={handleLogout} className="text-sm text-red-500 text-left px-4 py-2">Logout</button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-8 pb-20 lg:pb-8">{children}</main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-2 z-10">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) =>
            `flex flex-col items-center text-xs ${isActive ? 'text-blue-600' : 'text-gray-500'}`
          }>
            <span className="text-lg">•</span>
            {l.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Layout;
