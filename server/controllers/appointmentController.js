const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');

// GET /api/appointments  (receptionist/admin — all)
const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialty');
    res.json({ success: true, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/appointments/today  (doctor — today's schedule)
const getTodayAppointments = async (req, res) => {
  try {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end   = new Date(); end.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      doctorId: req.params.doctorId || req.query.doctorId,
      date: { $gte: start, $lte: end },
    }).populate('patientId', 'name bloodGroup phone');

    res.json({ success: true, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/appointments/mine  (patient — own appointments)
const getMyAppointments = async (req, res) => {
  try {
    // find patient profile linked to logged-in user
    const patient = await Patient.findOne({ userId: req.user.id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });

    const appointments = await Appointment.find({ patientId: patient._id })
      .populate('doctorId', 'name specialty location');
    res.json({ success: true, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/appointments
const createAppointment = async (req, res) => {
  try {
    // Auto-resolve patientId from logged-in user's patient profile
    const patient = await Patient.findOne({ userId: req.user.id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found. Please complete your profile first.' });

    const appointment = await Appointment.create({ ...req.body, patientId: patient._id });
    res.status(201).json({ success: true, data: appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/appointments/:id  (receptionist — update status)
const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, data: appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAppointments, getTodayAppointments, getMyAppointments, createAppointment, updateAppointment };
