const { body, param, query, validationResult } = require('express-validator');

// Middleware para verificar erros de validação
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Dados inválidos',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }
  
  next();
};

// Validações para usuários
const validateUserRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nome deve ter entre 2 e 100 caracteres'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('E-mail inválido'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Senha deve ter pelo menos 6 caracteres'),
  
  body('phone')
    .optional()
    .isMobilePhone('pt-BR')
    .withMessage('Telefone inválido'),
  
  handleValidationErrors
];

const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('E-mail inválido'),
  
  body('password')
    .notEmpty()
    .withMessage('Senha é obrigatória'),
  
  handleValidationErrors
];

const validateUserUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Nome deve ter entre 2 e 100 caracteres'),
  
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('E-mail inválido'),
  
  body('phone')
    .optional()
    .isMobilePhone('pt-BR')
    .withMessage('Telefone inválido'),
  
  handleValidationErrors
];

// Validações para agendamentos
const validateAppointmentCreate = [
  body('pet_name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Nome do pet é obrigatório e deve ter até 100 caracteres'),
  
  body('pet_type')
    .trim()
    .isIn(['Cachorro', 'Gato', 'Ave', 'Peixe', 'Réptil', 'Outro'])
    .withMessage('Tipo de pet inválido. Valores aceitos: Cachorro, Gato, Ave, Peixe, Réptil, Outro'),
  
  body('pet_breed')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Raça deve ter até 100 caracteres'),
  
  body('appointment_date')
    .isISO8601()
    .withMessage('Data do agendamento inválida')
    .custom((value) => {
      const date = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (date < today) {
        throw new Error('Data do agendamento não pode ser no passado');
      }
      
      return true;
    }),
  
  body('appointment_time')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Horário inválido (formato: HH:MM)')
    .custom((value) => {
      const hour = parseInt(value.split(':')[0]);
      if (hour < 8 || hour > 17) {
        throw new Error('Horário deve estar entre 08:00 e 17:00');
      }
      return true;
    }),
  
  body('reason')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Motivo deve ter entre 5 e 500 caracteres'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Observações devem ter até 1000 caracteres'),
  
  handleValidationErrors
];

const validateAppointmentUpdate = [
  body('pet_name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Nome do pet deve ter até 100 caracteres'),
  
  body('pet_type')
    .optional()
    .trim()
    .isIn(['Cachorro', 'Gato', 'Ave', 'Peixe', 'Réptil', 'Outro'])
    .withMessage('Tipo de pet inválido. Valores aceitos: Cachorro, Gato, Ave, Peixe, Réptil, Outro'),
  
  body('pet_breed')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Raça deve ter até 100 caracteres'),
  
  body('appointment_date')
    .optional()
    .isISO8601()
    .withMessage('Data do agendamento inválida')
    .custom((value) => {
      const date = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (date < today) {
        throw new Error('Data do agendamento não pode ser no passado');
      }
      
      return true;
    }),
  
  body('appointment_time')
    .optional()
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Horário inválido (formato: HH:MM)')
    .custom((value) => {
      const hour = parseInt(value.split(':')[0]);
      if (hour < 8 || hour > 17) {
        throw new Error('Horário deve estar entre 08:00 e 17:00');
      }
      return true;
    }),
  
  body('reason')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Motivo deve ter entre 5 e 500 caracteres'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Observações devem ter até 1000 caracteres'),
  
  body('status')
    .optional()
    .isIn(['scheduled', 'completed', 'cancelled', 'no_show'])
    .withMessage('Status inválido'),
  
  handleValidationErrors
];

// Validações para parâmetros
const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID deve ser um número inteiro positivo'),
  
  handleValidationErrors
];

// Validações para queries
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Página deve ser um número inteiro positivo'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limite deve ser entre 1 e 100'),
  
  handleValidationErrors
];

const validateDateRange = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Data inicial inválida'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Data final inválida')
    .custom((value, { req }) => {
      if (req.query.startDate && new Date(value) < new Date(req.query.startDate)) {
        throw new Error('Data final deve ser posterior à data inicial');
      }
      return true;
    }),
  
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateUserUpdate,
  validateAppointmentCreate,
  validateAppointmentUpdate,
  validateId,
  validatePagination,
  validateDateRange
};
