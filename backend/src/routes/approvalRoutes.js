const express = require('express');
const ApprovalController = require('../controllers/ApprovalController');
const authenticateJWT = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateJWT);

router.post('/', authorizeRoles(['Manager']), ApprovalController.processApproval);
router.get('/pending', authorizeRoles(['Manager', 'Admin']), ApprovalController.getPendingApprovals);

module.exports = router;
