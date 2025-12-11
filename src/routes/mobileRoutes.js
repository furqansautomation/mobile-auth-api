const express = require('express');
const router = express.Router();
const { 
  createMobile, 
  getAllMobiles, 
  getMobileById, 
  updateMobile, 
  deleteMobile 
} = require('../controllers/mobileController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Apply authentication middleware to ALL mobile routes
router.use(authenticateToken);

// Mobile CRUD routes
router.post('/', createMobile);           // Create mobile
router.get('/', getAllMobiles);           // Get all mobiles (with filters)
router.get('/:id', getMobileById);        // Get single mobile
router.put('/:id', updateMobile);         // Update mobile (full/partial)
router.delete('/:id', deleteMobile);      // Delete mobile

module.exports = router;