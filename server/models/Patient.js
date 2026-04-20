const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name:       { type: String, required: true },
  bloodGroup: { type: String, required: true },
  address:    { type: String, required: true },
  phone:      { type: String, required: true },
  email:      { type: String, required: true },
  reports: [{
    title:   { type: String },
    date:    { type: Date },
    fileUrl: { type: String },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);
