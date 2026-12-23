const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issueController');
const { auth } = require('../middleware/auth');

router.get('/', auth, issueController.getIssues);
router.post('/', auth, issueController.issueBlood);

module.exports = router;
