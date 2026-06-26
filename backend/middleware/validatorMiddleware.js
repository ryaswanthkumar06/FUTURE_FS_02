const { body, validationResult } = require('express-validator');

// Validation runner middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const loginRules = [
  body('email').isEmail().withMessage('Please include a valid email address').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

const leadRules = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').trim().isEmail().withMessage('Please include a valid email address').normalizeEmail(),
  body('phoneNumber').optional({ checkFalsy: true }).trim(),
  body('company').optional({ checkFalsy: true }).trim(),
  body('source')
    .optional()
    .isIn(['Website', 'LinkedIn', 'Referral', 'Facebook', 'Instagram', 'Other'])
    .withMessage('Invalid lead source'),
  body('status')
    .optional()
    .isIn(['New', 'Contacted', 'Follow Up', 'Qualified', 'Converted', 'Lost'])
    .withMessage('Invalid lead status'),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Invalid priority level'),
  body('notes').optional({ checkFalsy: true }).trim(),
  body('nextFollowUpDate')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Please provide a valid ISO date for follow-up'),
  validate,
];

const noteRules = [
  body('note').trim().notEmpty().withMessage('Note text is required'),
  body('nextFollowUpDate')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Please provide a valid ISO date for follow-up'),
  body('status')
    .optional()
    .isIn(['New', 'Contacted', 'Follow Up', 'Qualified', 'Converted', 'Lost'])
    .withMessage('Invalid lead status'),
  validate,
];

module.exports = {
  loginRules,
  leadRules,
  noteRules,
};
