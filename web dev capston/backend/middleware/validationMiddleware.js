const { body, param, validationResult } = require('express-validator');

// ─── Helper: Run validation and return errors ──────────────────────────────────
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed.',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

// ─── Auth Validators ───────────────────────────────────────────────────────────
const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required.')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters.'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Please provide a valid email.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters.')
    .matches(/\d/).withMessage('Password must contain at least one number.'),

  body('role')
    .optional()
    .isIn(['admin', 'manager', 'employee']).withMessage('Role must be admin, manager, or employee.'),

  validate
];

const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Please provide a valid email.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required.'),

  validate
];

// ─── Project Validators ────────────────────────────────────────────────────────
const validateProject = [
  body('title')
    .trim()
    .notEmpty().withMessage('Project title is required.')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be 3–100 characters.'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters.'),

  body('status')
    .optional()
    .isIn(['planning', 'active', 'on-hold', 'completed', 'cancelled'])
    .withMessage('Invalid project status.'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid priority value.'),

  body('deadline')
    .optional()
    .isISO8601().withMessage('Deadline must be a valid date (ISO 8601 format).')
    .toDate(),

  validate
];

// ─── Task Validators ───────────────────────────────────────────────────────────
const validateTask = [
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required.')
    .isLength({ min: 3, max: 150 }).withMessage('Title must be 3–150 characters.'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters.'),

  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'review', 'completed'])
    .withMessage('Invalid task status.'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid priority value.'),

  body('deadline')
    .optional()
    .isISO8601().withMessage('Deadline must be a valid date.')
    .toDate(),

  validate
];

// ─── Comment Validator ─────────────────────────────────────────────────────────
const validateComment = [
  body('text')
    .trim()
    .notEmpty().withMessage('Comment text is required.')
    .isLength({ max: 300 }).withMessage('Comment cannot exceed 300 characters.'),

  validate
];

// ─── MongoDB ObjectId Validator ────────────────────────────────────────────────
const validateObjectId = (paramName) => [
  param(paramName)
    .isMongoId().withMessage(`Invalid ${paramName} format.`),
  validate
];

module.exports = {
  validateRegister,
  validateLogin,
  validateProject,
  validateTask,
  validateComment,
  validateObjectId
};
