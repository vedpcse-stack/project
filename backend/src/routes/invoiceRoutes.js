const express = require('express');
const InvoiceController = require('../controllers/InvoiceController');
const authenticateJWT = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateJWT);

router.post('/', authorizeRoles(['Vendor']), InvoiceController.generateInvoice);
router.get('/', authorizeRoles(['Admin', 'Manager', 'Procurement Officer', 'Vendor']), InvoiceController.getInvoices);
router.get('/:id', authorizeRoles(['Admin', 'Manager', 'Procurement Officer', 'Vendor']), InvoiceController.getInvoiceById);
router.get('/:id/download', authorizeRoles(['Admin', 'Manager', 'Procurement Officer', 'Vendor']), InvoiceController.downloadInvoicePDF);
router.post('/:id/email', authorizeRoles(['Admin', 'Procurement Officer', 'Vendor']), InvoiceController.emailInvoice);

module.exports = router;
