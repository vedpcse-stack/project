const express = require('express');
const AuthController = require('../controllers/AuthController');
const authenticateJWT = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/signup', AuthController.signup);
router.post('/login', AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);
router.post('/logout', authenticateJWT, AuthController.logout);

module.exports = router;
