const express = require('express');
const router = express.Router();
const { getPatients, createPatient, getPatient, updatePatient } = require('../controllers/patientController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/',     protect, authorize('receptionist', 'admin', 'patient'), getPatients);
router.post('/',    protect, authorize('receptionist'), createPatient);
router.get('/:id',  protect, authorize('patient', 'doctor', 'receptionist', 'admin'), getPatient);
router.put('/:id',  protect, authorize('patient', 'receptionist', 'admin'), updatePatient);

module.exports = router;
