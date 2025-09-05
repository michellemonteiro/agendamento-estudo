const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { auth, adminAuth } = require('../middleware/auth');
const {
  validateAppointmentCreate,
  validateAppointmentUpdate,
  validateId,
  validatePagination,
  validateDateRange
} = require('../middleware/validation');

// Rotas públicas (para verificar horários disponíveis)
router.get('/available-times/:date', appointmentController.getAvailableTimes);

// Rotas protegidas para usuários
router.post('/', auth, validateAppointmentCreate, appointmentController.create);
router.get('/my-appointments', auth, validatePagination, appointmentController.getUserAppointments);
router.get('/:id', auth, validateId, appointmentController.getById);
router.put('/:id', auth, validateId, validateAppointmentUpdate, appointmentController.update);
router.post('/:id/cancel', auth, validateId, appointmentController.cancel);

// Rotas protegidas para administradores
router.get('/', adminAuth, validatePagination, appointmentController.getAllAppointments);
router.get('/by-date/:date', adminAuth, appointmentController.getAppointmentsByDate);
router.get('/by-date-range', adminAuth, validateDateRange, appointmentController.getAppointmentsByDateRange);
router.put('/:id/status', adminAuth, validateId, appointmentController.updateStatus);
router.delete('/:id', adminAuth, validateId, appointmentController.delete);
router.get('/statistics/overview', adminAuth, appointmentController.getStatistics);

module.exports = router;
