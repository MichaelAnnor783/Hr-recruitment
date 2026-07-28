const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  register, login, refresh, getMe, updateProfile,
  forgotPassword, resetPassword,
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(['APPLICANT', 'ADMIN']).withMessage('Invalid role'),
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/refresh', refresh);
router.get('/me', authenticate, getMe);
router.patch('/profile', authenticate, upload.single('resume'), updateProfile);
router.post('/forgot-password', body('email').isEmail(), forgotPassword);
router.post('/reset-password', body('newPassword').isLength({ min: 8 }), resetPassword);

module.exports = router;
