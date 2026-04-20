import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

const emptyForm = { name: '', specialty: '', location: '', phone: '', email: '', hospitalId: '' };

const AdminDashboard = () => {
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [nameSearch, setNameSearch] = useState('');

  const fetchDoctors = async (name = '') => {
    try {
      const { data } = await api.get(`/api/doctors?name=${name}`);
      setDoctors(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  const handleHospitalSearch = (e) => {
    e.preventDefault();
    fetchDoctors(hospitalSearch);
  };

  const handleNameSearch = (e) => {
    setNameSearch(e.target.value);
    fetchDoctors(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) {
        await api.put(`/api/doctors/${editId}`, form);
      } else {
        await api.post('/api/doctors', form);
      }
      setForm(emptyForm); setEditId(null); setShowForm(false);
      fetchDoctors(nameSearch);
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving doctor');
    }
  };

  const handleEdit = (doc) => {
    setForm({ name: doc.name, specialty: doc.specialty, location: doc.location, phone: doc.phone, email: doc.email, hospitalId: doc.hospitalId || '' });
    setEditId(doc._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    await api.delete(`/api/doctors/${id}`);
    fetchDoctors(nameSearch);
  };

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Admin Panel</h2>
        <p className="text-gray-500 text-sm mt-1">Manage hospital doctors</p>
      </div>

      {/* Hospital ID Search Bar */}
      <form onSubmit={handleHospitalSearch} className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Search by Hospital ID or name..."
          value={hospitalSearch}
          onChange={(e) => setHospitalSearch(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-blue-700">
          Search
        </button>
      </form>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-blue-100">
          <h3 className="text-lg font-semibold text-blue-700 mb-4">{editId ? 'Edit Doctor' : 'Add Doctor'}</h3>
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Hospital ID</label>
              <input placeholder="Hospital ID" className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                value={form.hospitalId} onChange={(e) => setForm({ ...form, hospitalId: e.target.value })} />
            </div>
            {[['name','Doctor Name'],['specialty','Specialty'],['location','Location'],['phone','Phone'],['email','Email']].map(([f, label]) => (
              <div key={f}>
                <label className="text-xs text-gray-500 mb-1 block">{label}</label>
                <input placeholder={label} required className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
              </div>
            ))}
            <div className="col-span-full flex gap-3 pt-2">
              <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-blue-700">
                {editId ? 'Update' : 'Save'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }}
                className="text-gray-500 hover:text-gray-700 text-sm px-4 py-2 border rounded-lg">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Display Info Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-b">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-700">Doctor List</span>
            <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full">{doctors.length}</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text" placeholder="Name search..." value={nameSearch} onChange={handleNameSearch}
              className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 w-44"
            />
            <button onClick={() => { setForm(emptyForm); setEditId(null); setShowForm(true); }}
              className="bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-blue-700 whitespace-nowrap">
              + Add Doctor
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
              <tr>
                {['Name', 'ID/Specialty', 'Location', 'Phone', 'Email', 'Edit', 'Delete'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {doctors.length === 0 && (
                <tr><td colSpan={7} className="text-center py-10 text-gray-400">No doctors found</td></tr>
              )}
              {doctors.map((doc) => (
                <tr key={doc._id} className="hover:bg-blue-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800">{doc.name}</td>
                  <td className="px-4 py-3 text-blue-600">{doc.specialty}</td>
                  <td className="px-4 py-3 text-gray-600">{doc.location}</td>
                  <td className="px-4 py-3 text-gray-600">{doc.phone}</td>
                  <td className="px-4 py-3 text-gray-600">{doc.email}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleEdit(doc)}
                      className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-lg text-xs hover:bg-yellow-200">
                      Edit
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(doc._id)}
                      className="bg-red-100 text-red-600 px-3 py-1 rounded-lg text-xs hover:bg-red-200">
                      Delete
                    </button>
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

export default AdminDashboard;
