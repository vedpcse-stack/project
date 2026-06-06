const express = require('express');
const VendorController = require('../controllers/VendorController');
const authenticateJWT = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateJWT);

router.get('/', authorizeRoles(['Admin', 'Manager', 'Procurement Officer']), VendorController.getVendors);
router.get('/:id', authorizeRoles(['Admin', 'Manager', 'Procurement Officer']), VendorController.getVendorById);
router.post('/', authorizeRoles(['Admin', 'Procurement Officer']), VendorController.createVendor);
router.put('/:id', authorizeRoles(['Admin', 'Procurement Officer']), VendorController.updateVendor);
router.patch('/:id/status', authorizeRoles(['Admin', 'Manager']), VendorController.updateVendorStatus);
router.delete('/:id', authorizeRoles(['Admin']), VendorController.deleteVendor);

module.exports = router;
