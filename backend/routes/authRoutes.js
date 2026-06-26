const express = require('express');
const router = express.Router();
const { loginAdmin, getMe, getUsers } = require('../controllers/authController');
const { loginRules } = require('../middleware/validatorMiddleware');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', loginRules, loginAdmin);
router.get('/me', protect, getMe);
router.get('/users', protect, getUsers);

module.exports = router;
