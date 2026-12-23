const express = require('express');
const router = express.Router();
const donorController = require('../controllers/donorController');
const { auth } = require('../middleware/auth');

router.get('/', auth, donorController.getDonors);
router.post('/', auth, donorController.addDonor);
router.put('/:id', auth, donorController.updateDonor);
router.delete('/:id', auth, donorController.deleteDonor);

module.exports = router;
