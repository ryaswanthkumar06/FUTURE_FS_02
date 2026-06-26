const express = require('express');
const router = express.Router();
const {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  addLeadNote,
  exportLeads,
  importLeads,
} = require('../controllers/leadController');
const { protect } = require('../middleware/authMiddleware');
const { leadRules, noteRules } = require('../middleware/validatorMiddleware');

// All lead routes are protected
router.use(protect);

router.route('/')
  .get(getLeads)
  .post(leadRules, createLead);

router.post('/import', importLeads);
router.get('/export', exportLeads);

router.route('/:id')
  .get(getLeadById)
  .put(leadRules, updateLead)
  .delete(deleteLead);

router.post('/:id/note', noteRules, addLeadNote);

module.exports = router;
