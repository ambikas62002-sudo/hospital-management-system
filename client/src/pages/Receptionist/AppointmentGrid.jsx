import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

const emptyPatient = { name: '', email: '', phone: '', bloodGroup: '', address: '' };

const AppointmentGrid = () => {
  const [appointments, setAppointments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [patientForm, setPatientForm] = useState(emptyPatient);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedAppt, setSelectedAppt] = useState(null);

  const fetchAppointments = () => {
    api.get('/api/appointments')
      .then(({ data }) => setAppointments(data.data))
      .catch(console.error);
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleStatusToggle = async (id, current) => {
    const next = current === 'Pending' ? 'Complete' : 'Pending';
    await api.put(`/api/appointments/${id}`, { status: next });
    fetchAppointments();
  };

  const handleAddPatient = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.post('/api/patients', patientForm);
      setSuccess('Patient added successfully!');
      setPatientForm(emptyPatient);
      setTimeout(() => { setShowForm(false); setSuccess(''); }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add patient');
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Receptionist Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Manage appointments and patients</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-blue-500">
          <p className="text-xs text-gray-500">Total Appointments</p>
          <p className="text-2xl font-bold text-gray-800">{appointments.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-yellow-400">
          <p className="text-xs text-gray-500">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{appointments.filter(a => a.status === 'Pending').length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-green-500">
          <p className="text-xs text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-green-600">{appointments.filter(a => a.status === 'Complete').length}</p>
        </div>
      </div>

      {/* View Appointments */}
      <div className="bg-white rounded-xl shadow-md mb-6">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-gray-700">View Appointments</h3>
          <button onClick={() => { setShowForm(!showForm); setError(''); setSuccess(''); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
            + Add Patient
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                {['Patient Name', 'Doctor', 'Hospital', 'Date', 'Time Slot', 'Status', 'Action'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {appointments.length === 0 && (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">No appointments found</td></tr>
              )}
              {appointments.map((a) => (
                <tr key={a._id}
                  onClick={() => setSelectedAppt(selectedAppt?._id === a._id ? null : a)}
                  className="hover:bg-blue-50 cursor-pointer transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800">{a.patientId?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{a.doctorId?.name || '—'}</td>
                  <td className="px-4 py-3 text-gray-600">{a.hospital}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(a.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-gray-600">{a.timeSlot}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      a.status === 'Complete' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleStatusToggle(a._id, a.status)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                        a.status === 'Pending'
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}>
                      {a.status === 'Pending' ? 'Complete' : 'Reopen'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Appointment Detail Panel (from whiteboard: Patient Name, Time Slot, Doctor Name, Medicine, Complete) */}
      {selectedAppt && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border-l-4 border-blue-500">
          <h3 className="font-semibold text-gray-700 mb-4">Appointment Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-500">Patient Name:</span> <span className="font-medium">{selectedAppt.patientId?.name}</span></div>
            <div><span className="text-gray-500">Time Slot:</span> <span className="font-medium">{selectedAppt.timeSlot}</span></div>
            <div><span className="text-gray-500">Doctor Name:</span> <span className="font-medium">{selectedAppt.doctorId?.name}</span></div>
            <div><span className="text-gray-500">Medicine/Notes:</span> <span className="font-medium">{selectedAppt.notes || '—'}</span></div>
            <div><span className="text-gray-500">Status:</span>
              <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${selectedAppt.status === 'Complete' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {selectedAppt.status}
              </span>
            </div>
          </div>
          <button
            onClick={() => handleStatusToggle(selectedAppt._id, selectedAppt.status)}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-green-700">
            Mark {selectedAppt.status === 'Pending' ? 'Complete' : 'Pending'}
          </button>
        </div>
      )}

      {/* Add Patient Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Add New Patient</h3>
          {error   && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>}
          {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg mb-4">{success}</div>}
          <form onSubmit={handleAddPatient} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[['name','Full Name'],['email','Email'],['phone','Phone'],['address','Address'],['bloodGroup','Blood Group']].map(([f, label]) => (
              <div key={f}>
                <label className="text-xs text-gray-500 mb-1 block">{label}</label>
                <input placeholder={label} required
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  value={patientForm[f]} onChange={(e) => setPatientForm({ ...patientForm, [f]: e.target.value })} />
              </div>
            ))}
            <div className="col-span-full flex gap-3">
              <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-blue-700">Save</button>
              <button type="button" onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700 text-sm px-4 py-2 border rounded-lg">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
};

export default AppointmentGrid;
