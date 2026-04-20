const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor',  required: true },
  hospital:  { type: String, required: true },
  date:      { type: Date,   required: true },
  timeSlot:  { type: String, required: true },
  status:    { type: String, enum: ['Pending', 'Complete'], default: 'Pending' },
  notes:     { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
