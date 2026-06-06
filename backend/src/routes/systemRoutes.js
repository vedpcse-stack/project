const express = require('express');
const SystemController = require('../controllers/SystemController');
const authenticateJWT = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateJWT);

router.get('/notifications', SystemController.getNotifications);
router.put('/notifications/read', SystemController.readNotifications);
router.get('/logs', authorizeRoles(['Admin']), SystemController.getActivityLogs);
router.get('/dashboard-metrics', SystemController.getDashboardMetrics);

module.exports = router;
