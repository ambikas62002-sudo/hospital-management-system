import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [reportFilter, setReportFilter] = useState({ from: '', to: '' });
  const [filteredReports, setFilteredReports] = useState([]);

  useEffect(() => {
    // Fetch patient profile
    api.get(`/api/patients?userId=${user.id}`)
      .then(({ data }) => {
        if (data.data.length > 0) {
          const p = data.data[0];
          setProfile(p);
          setFilteredReports(p.reports || []);
        }
      })
      .catch(console.error);

    // Fetch appointments
    api.get('/api/appointments/mine')
      .then(({ data }) => setAppointments(data.data))
      .catch(console.error);
  }, [user.id]);

  const handleReportFilter = () => {
    if (!profile?.reports) return;
    const from = reportFilter.from ? new Date(reportFilter.from) : null;
    const to = reportFilter.to ? new Date(reportFilter.to) : null;
    const filtered = profile.reports.filter((r) => {
      const d = new Date(r.date);
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    });
    setFilteredReports(filtered);
  };

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Patient Dashboard</h2>

      {/* Profile Section */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-blue-700">My Profile</h3>
          <button onClick={() => navigate('/patient/profile')}
            className="text-sm text-blue-600 hover:underline">
            Edit Profile
          </button>
        </div>
        {profile ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-500">Name:</span> <span className="font-medium text-gray-800">{profile.name}</span></div>
            <div><span className="text-gray-500">Blood Group:</span> <span className="font-medium text-red-600">{profile.bloodGroup}</span></div>
            <div><span className="text-gray-500">Address:</span> <span className="font-medium text-gray-800">{profile.address}</span></div>
            <div><span className="text-gray-500">Phone:</span> <span className="font-medium text-gray-800">{profile.phone}</span></div>
            <div className="sm:col-span-2"><span className="text-gray-500">Email:</span> <span className="font-medium text-gray-800">{profile.email}</span></div>
          </div>
        ) : (
          <p className="text-gray-400 text-sm">No profile found. <button onClick={() => navigate('/patient/profile')} className="text-blue-600 hover:underline">Create one</button></p>
        )}
      </div>

      {/* View Reports */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-blue-700 mb-4">View Reports</h3>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">From Date</label>
            <input type="date" value={reportFilter.from} onChange={(e) => setReportFilter({ ...reportFilter, from: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
          </div>
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">To Date</label>
            <input type="date" value={reportFilter.to} onChange={(e) => setReportFilter({ ...reportFilter, to: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
          </div>
          <button onClick={handleReportFilter}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-blue-700 self-end">
            Filter
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                {['Report Title', 'Date', 'File'].map((h) => <th key={h} className="px-4 py-3 text-left">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredReports.length === 0 && (
                <tr><td colSpan={3} className="text-center py-6 text-gray-400">No reports found</td></tr>
              )}
              {filteredReports.map((r, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-800">{r.title}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(r.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {r.fileUrl ? <a href={r.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-xs">View</a> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Appointments */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-blue-700">My Appointments</h3>
          <button onClick={() => navigate('/patient/book')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
            + Book Appointment
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                {['Doctor', 'Specialty', 'Hospital', 'Date', 'Time Slot', 'Status'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {appointments.length === 0 && (
                <tr><td colSpan={6} className="text-center py-6 text-gray-400">No appointments yet</td></tr>
              )}
              {appointments.map((a) => (
                <tr key={a._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{a.doctorId?.name}</td>
                  <td className="px-4 py-3 text-blue-600">{a.doctorId?.specialty}</td>
                  <td className="px-4 py-3 text-gray-600">{a.hospital}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(a.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-gray-600">{a.timeSlot}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${a.status === 'Complete' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default PatientDashboard;
