const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, updateUserStatus, deleteUser } = require('../controllers/adminController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.get('/dashboard', authenticate, authorizeAdmin(), getDashboardStats);
router.get('/users', authenticate, authorizeAdmin(), getAllUsers);
router.patch('/users/:id/status', authenticate, authorizeAdmin(), updateUserStatus);
router.delete('/users/:id', authenticate, authorizeAdmin('SUPER_ADMIN'), deleteUser);

module.exports = router;
