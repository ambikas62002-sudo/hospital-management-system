import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/appointments/today')
      .then(({ data }) => setAppointments(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <Layout>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Doctor Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Welcome, Dr. {user?.username} · {today}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-blue-500">
          <p className="text-xs text-gray-500">Today's Appointments</p>
          <p className="text-2xl font-bold text-gray-800">{appointments.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-green-500">
          <p className="text-xs text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-green-600">{appointments.filter(a => a.status === 'Complete').length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appointments List */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-gray-700">Today's Schedule</h3>
          </div>
          {loading ? (
            <p className="text-center py-10 text-gray-400">Loading...</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {appointments.length === 0 && (
                <p className="text-center py-10 text-gray-400">No appointments today</p>
              )}
              {appointments.map((a) => (
                <div key={a._id}
                  onClick={() => setSelected(selected?._id === a._id ? null : a)}
                  className={`p-4 cursor-pointer hover:bg-blue-50 transition-colors ${selected?._id === a._id ? 'bg-blue-50' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                        {a.patientId?.name?.charAt(0) || 'P'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{a.patientId?.name}</p>
                        <p className="text-xs text-gray-500">{a.timeSlot} · {a.hospital}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      a.status === 'Complete' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {a.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Patient History Panel */}
        <div className="bg-white rounded-xl shadow-md">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-gray-700">Patient History</h3>
          </div>
          {selected ? (
            <div className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                  {selected.patientId?.name?.charAt(0) || 'P'}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{selected.patientId?.name}</p>
                  <p className="text-xs text-gray-500">{selected.patientId?.phone}</p>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">Blood Group</span>
                  <span className="font-medium text-red-600">{selected.patientId?.bloodGroup || '—'}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">Time Slot</span>
                  <span className="font-medium">{selected.timeSlot}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">Hospital</span>
                  <span className="font-medium">{selected.hospital}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">Status</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    selected.status === 'Complete' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>{selected.status}</span>
                </div>
                {selected.notes && (
                  <div className="py-2">
                    <p className="text-gray-500 mb-1">Notes</p>
                    <p className="text-gray-800 bg-gray-50 rounded-lg p-3 text-xs">{selected.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-gray-400 text-sm">
              <p>Click an appointment to view patient details</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default DoctorDashboard;
