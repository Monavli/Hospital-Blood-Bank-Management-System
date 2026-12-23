const express = require('express');
const router = express.Router();
const bloodController = require('../controllers/bloodController');
const { auth } = require('../middleware/auth');

router.get('/', auth, bloodController.getInventory);
router.get('/stats', auth, bloodController.getBloodStats);
router.post('/', auth, bloodController.addBloodUnit);
router.put('/:id', auth, bloodController.updateBloodUnit);
router.delete('/:id', auth, bloodController.deleteBloodUnit);

module.exports = router;
