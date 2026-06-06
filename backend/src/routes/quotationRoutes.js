const express = require('express');
const QuotationController = require('../controllers/QuotationController');
const authenticateJWT = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateJWT);

router.post('/', authorizeRoles(['Vendor']), QuotationController.submitQuotation);
router.get('/rfq/:rfqId', authorizeRoles(['Admin', 'Manager', 'Procurement Officer']), QuotationController.getQuotationsForRFQ);
router.get('/rfq/:rfqId/comparison', authorizeRoles(['Admin', 'Manager', 'Procurement Officer']), QuotationController.getComparisonMatrix);

module.exports = router;
