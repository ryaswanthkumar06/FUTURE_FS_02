const express = require('express');
const router = express.Router();
const { sendFollowUpEmail } = require('../controllers/emailController');
const { protect } = require('../middleware/authMiddleware');

router.post('/follow-up', protect, sendFollowUpEmail);

module.exports = router;
