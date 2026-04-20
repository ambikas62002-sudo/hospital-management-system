import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';

const empty = { name: '', specialty: '', location: '', phone: '', email: '', userId: '' };

const DoctorManagement = () => {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const fetchDoctors = async (q = '') => {
    const { data } = await api.get(`/api/doctors?name=${q}`);
    setDoctors(data.data);
  };

  useEffect(() => { fetchDoctors(); }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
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
      setForm(empty); setEditId(null); setShowForm(false);
      fetchDoctors(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving doctor');
    }
  };

  const handleEdit = (doc) => {
    setForm({ name: doc.name, specialty: doc.specialty, location: doc.location, phone: doc.phone, email: doc.email, userId: doc.userId });
    setEditId(doc._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    await api.delete(`/api/doctors/${id}`);
    fetchDoctors(search);
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Doctor Management</h2>
        <button onClick={() => { setForm(empty); setEditId(null); setShowForm(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">
          + Add Doctor
        </button>
      </div>

      <input
        type="text" placeholder="Search by name..." value={search} onChange={handleSearch}
        className="border rounded-lg px-4 py-2 w-full sm:w-72 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <h3 className="col-span-full text-lg font-semibold text-gray-700">{editId ? 'Edit Doctor' : 'New Doctor'}</h3>
          {error && <p className="col-span-full text-red-500 text-sm">{error}</p>}
          {['name', 'specialty', 'location', 'phone', 'email'].map((f) => (
            <input key={f} placeholder={f.charAt(0).toUpperCase() + f.slice(1)} required
              className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
            />
          ))}
          <div className="col-span-full flex gap-3">
            <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 text-sm">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700 text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="min-w-full text-sm">
          <thead className="bg-blue-50 text-gray-600 uppercase text-xs">
            <tr>
              {['Name', 'Specialty', 'Location', 'Phone', 'Email', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {doctors.length === 0 && (
              <tr><td colSpan={6} className="text-center py-6 text-gray-400">No doctors found</td></tr>
            )}
            {doctors.map((doc) => (
              <tr key={doc._id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{doc.name}</td>
                <td className="px-4 py-3">{doc.specialty}</td>
                <td className="px-4 py-3">{doc.location}</td>
                <td className="px-4 py-3">{doc.phone}</td>
                <td className="px-4 py-3">{doc.email}</td>
                <td className="px-4 py-3 flex gap-2">
                  <button onClick={() => handleEdit(doc)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(doc._id)} className="text-red-500 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
};

export default DoctorManagement;
