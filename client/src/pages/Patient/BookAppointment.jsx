import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';

const timeSlots = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'];

const BookAppointment = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [specialistFilter, setSpecialistFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [specialties, setSpecialties] = useState([]);
  const [locations, setLocations] = useState([]);
  const [form, setForm] = useState({ doctorId: '', hospital: '', date: '', timeSlot: '' });
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchDoctors = async (params = {}) => {
    const q = new URLSearchParams(params).toString();
    const { data } = await api.get(`/api/doctors?${q}`);
    setDoctors(data.data);
    // Build filter options from results
    const specs = [...new Set(data.data.map((d) => d.specialty))];
    const locs  = [...new Set(data.data.map((d) => d.location))];
    setSpecialties(specs);
    setLocations(locs);
  };

  useEffect(() => { fetchDoctors(); }, []);

  const handleSearch = () => {
    fetchDoctors({ name: search, specialty: specialistFilter, location: locationFilter });
  };

  const handleSelectDoctor = (doc) => {
    setSelectedDoctor(doc);
    setForm({ ...form, doctorId: doc._id, hospital: doc.location });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.doctorId) return setError('Please select a doctor');
    try {
      await api.post('/api/appointments', form);
      setSuccess('Appointment booked successfully!');
      setTimeout(() => navigate('/patient'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    }
  };

  return (
    <Layout>
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/patient')} className="text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-2xl font-bold text-gray-800">Book Appointment</h2>
      </div>

      {/* Search Filters */}
      <div className="bg-white rounded-xl shadow-md p-5 mb-6">
        <h3 className="text-sm font-semibold text-gray-600 mb-3">Search Doctors</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
          <input
            type="text" placeholder="Doctor name..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <select value={specialistFilter} onChange={(e) => setSpecialistFilter(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-700">
            <option value="">All Specialists</option>
            {specialties.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-700">
            <option value="">All Locations</option>
            {locations.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <button onClick={handleSearch} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-blue-700">
          Search
        </button>
      </div>

      {/* Doctor Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {doctors.length === 0 && (
          <p className="text-gray-400 text-sm col-span-full text-center py-6">No doctors found</p>
        )}
        {doctors.map((doc) => (
          <div key={doc._id}
            onClick={() => handleSelectDoctor(doc)}
            className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${
              form.doctorId === doc._id
                ? 'border-blue-600 bg-blue-50 shadow-md'
                : 'border-gray-200 hover:border-blue-300 bg-white'
            }`}>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                {doc.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">{doc.name}</p>
                <p className="text-xs text-blue-600">{doc.specialty}</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">📍 {doc.location}</p>
            <p className="text-xs text-gray-500">📞 {doc.phone}</p>
            <div className={`mt-2 text-xs px-2 py-0.5 rounded-full inline-block ${doc.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
              {doc.available ? 'Available' : 'Unavailable'}
            </div>
          </div>
        ))}
      </div>

      {/* Booking Form */}
      {selectedDoctor && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-blue-700 mb-1">Book with Dr. {selectedDoctor.name}</h3>
          <p className="text-sm text-gray-500 mb-4">{selectedDoctor.specialty} · {selectedDoctor.location}</p>
          {success && <p className="text-green-600 text-sm mb-3">{success}</p>}
          {error   && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Hospital</label>
              <input placeholder="Hospital name" required
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Date</label>
              <input type="date" required
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 mb-1 block">Time Slot</label>
              <div className="grid grid-cols-4 gap-2">
                {timeSlots.map((t) => (
                  <button key={t} type="button"
                    onClick={() => setForm({ ...form, timeSlot: t })}
                    className={`py-2 rounded-lg text-xs border transition-all ${
                      form.timeSlot === t
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-200 text-gray-600 hover:border-blue-400'
                    }`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <button type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium">
                Book Appointment
              </button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
};

export default BookAppointment;
