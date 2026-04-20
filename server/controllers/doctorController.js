const Doctor = require('../models/Doctor');

// GET /api/doctors?name=&specialty=&location=&hospitalId=
const getDoctors = async (req, res) => {
  try {
    const { name, specialty, location, hospitalId } = req.query;
    const filter = {};
    if (name)       filter.name       = { $regex: name, $options: 'i' };
    if (specialty)  filter.specialty  = { $regex: specialty, $options: 'i' };
    if (location)   filter.location   = { $regex: location, $options: 'i' };
    if (hospitalId) filter.hospitalId = { $regex: hospitalId, $options: 'i' };

    const doctors = await Doctor.find(filter);
    res.json({ success: true, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/doctors
const createDoctor = async (req, res) => {
  try {
    console.log('Received body:', req.body);
    // Remove userId if empty string to avoid ObjectId cast error
    const { userId, ...rest } = req.body;
    const payload = userId ? { ...rest, userId } : rest;
    console.log('Payload to save:', payload);
    const doctor = await Doctor.create(payload);
    res.status(201).json({ success: true, data: doctor });
  } catch (err) {
    console.error('Error creating doctor:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/doctors/:id
const updateDoctor = async (req, res) => {
  try {
    const { userId, ...rest } = req.body;
    const payload = userId ? { ...rest, userId } : rest;
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, data: doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/doctors/:id
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, message: 'Doctor deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDoctors, createDoctor, updateDoctor, deleteDoctor };
