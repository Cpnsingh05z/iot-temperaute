const express = require('express');
const router = express.Router();

const {
  createUser,
  loginUser,
  changePassword,
  requireAdmin
} = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.post('/users', authMiddleware, requireAdmin, createUser);
router.post('/change-password', authMiddleware, changePassword);

module.exports = router;
