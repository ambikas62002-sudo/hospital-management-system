const express = require('express');
const router = express.Router();
const {
  getAppointments,
  getTodayAppointments,
  getMyAppointments,
  createAppointment,
  updateAppointment,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/today', protect, authorize('doctor'), getTodayAppointments);
router.get('/mine',  protect, authorize('patient'), getMyAppointments);
router.get('/',      protect, authorize('receptionist', 'admin'), getAppointments);
router.post('/',     protect, authorize('patient'), createAppointment);
router.put('/:id',   protect, authorize('receptionist'), updateAppointment);

module.exports = router;
