const express = require('express');
const POController = require('../controllers/POController');
const authenticateJWT = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateJWT);

router.post('/', authorizeRoles(['Admin', 'Procurement Officer']), POController.generatePO);
router.get('/', authorizeRoles(['Admin', 'Manager', 'Procurement Officer', 'Vendor']), POController.getPOs);
router.get('/:id', authorizeRoles(['Admin', 'Manager', 'Procurement Officer', 'Vendor']), POController.getPOById);
router.get('/:id/download', authorizeRoles(['Admin', 'Manager', 'Procurement Officer', 'Vendor']), POController.downloadPOPDF);

module.exports = router;
