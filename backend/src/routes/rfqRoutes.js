const express = require('express');
const RFQController = require('../controllers/RFQController');
const authenticateJWT = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateJWT);

router.get('/', authorizeRoles(['Admin', 'Manager', 'Procurement Officer', 'Vendor']), RFQController.getRFQs);
router.get('/:id', authorizeRoles(['Admin', 'Manager', 'Procurement Officer', 'Vendor']), RFQController.getRFQById);
router.post('/', authorizeRoles(['Admin', 'Procurement Officer']), RFQController.createRFQ);
router.put('/:id', authorizeRoles(['Admin', 'Procurement Officer']), RFQController.updateRFQ);
router.delete('/:id', authorizeRoles(['Admin', 'Procurement Officer']), RFQController.deleteRFQ);

module.exports = router;
