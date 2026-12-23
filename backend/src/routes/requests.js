const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const { auth } = require('../middleware/auth');

router.get('/', auth, requestController.getRequests);
router.post('/', auth, requestController.addRequest);
router.put('/:id/status', auth, requestController.updateRequestStatus);

module.exports = router;
