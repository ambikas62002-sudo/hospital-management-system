import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/appointments/today')
      .then(({ data }) => setAppointments(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Today's Appointments</h2>
      {loading ? <p className="text-gray-400">Loading...</p> : (
        <div className="overflow-x-auto bg-white rounded-xl shadow">
          <table className="min-w-full text-sm">
            <thead className="bg-blue-50 text-gray-600 uppercase text-xs">
              <tr>
                {['Patient', 'Blood Group', 'Phone', 'Time Slot', 'Hospital', 'Status', 'Notes'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 && (
                <tr><td colSpan={7} className="text-center py-6 text-gray-400">No appointments today</td></tr>
              )}
              {appointments.map((a) => (
                <tr key={a._id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">{a.patientId?.name}</td>
                  <td className="px-4 py-3">{a.patientId?.bloodGroup}</td>
                  <td className="px-4 py-3">{a.patientId?.phone}</td>
                  <td className="px-4 py-3">{a.timeSlot}</td>
                  <td className="px-4 py-3">{a.hospital}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${a.status === 'Complete' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{a.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};

export default DoctorAppointments;
