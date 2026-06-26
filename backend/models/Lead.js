const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Please add a full name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    phoneNumber: {
      type: String,
      trim: true,
      default: '',
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    source: {
      type: String,
      required: [true, 'Please select a lead source'],
      enum: ['Website', 'LinkedIn', 'Referral', 'Facebook', 'Instagram', 'Other'],
      default: 'Website',
    },
    status: {
      type: String,
      required: [true, 'Please select a lead status'],
      enum: ['New', 'Contacted', 'Follow Up', 'Qualified', 'Converted', 'Lost'],
      default: 'New',
    },
    priority: {
      type: String,
      required: [true, 'Please select a priority level'],
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    notes: {
      type: String,
      default: '',
    },
    nextFollowUpDate: {
      type: Date,
      default: null,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    stage: {
      type: String,
      enum: ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'],
      default: 'New',
    },
  },
  {
    timestamps: true,
  }
);

leadSchema.index({ fullName: 'text', email: 'text', company: 'text' });

module.exports = mongoose.model('Lead', leadSchema);
