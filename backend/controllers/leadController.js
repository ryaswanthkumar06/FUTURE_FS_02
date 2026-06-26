const Lead = require('../models/Lead');
const FollowUp = require('../models/FollowUp');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');
const { getLeadQueryForUser, canManageLeads, canViewLead } = require('../utils/roleAccess');

// Helper to log activities
const logActivity = async (action, details, req, leadId = null) => {
  try {
    const adminName = req.admin ? req.admin.name : 'System';
    await ActivityLog.create({
      action,
      details,
      adminName,
      leadId,
    });
  } catch (err) {
    console.error('Error logging activity:', err.message);
  }
};

// @desc    Get all leads (with search, filter, sorting, pagination)
// @route   GET /api/leads
// @access  Private
const getLeads = async (req, res) => {
  try {
    const { search, status, source, priority, sortBy, sortOrder, page = 1, limit = 10 } = req.query;

    const query = getLeadQueryForUser(req.admin);

    // Apply Search (checks fullName, email, company)
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }

    // Apply Filters
    if (status) query.status = status;
    if (source) query.source = source;
    if (priority) query.priority = priority;

    // Sorting
    let sort = { createdAt: -1 }; // Default: Newest first
    if (sortBy) {
      const order = sortOrder === 'asc' ? 1 : -1;
      sort = { [sortBy]: order };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const pageSize = parseInt(limit);

    const totalLeads = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .sort(sort)
      .skip(skip)
      .limit(pageSize);

    res.json({
      leads,
      pagination: {
        totalLeads,
        totalPages: Math.ceil(totalLeads / pageSize),
        currentPage: parseInt(page),
        pageSize,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching leads' });
  }
};

// @desc    Get single lead by ID with notes timeline
// @route   GET /api/leads/:id
// @access  Private
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    // Fetch chronological follow-ups/notes
    const timeline = await FollowUp.find({ leadId: lead._id }).sort({ date: 1 });

    res.json({ lead, timeline });
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Lead not found' });
    }
    res.status(500).json({ message: 'Server error retrieving lead details' });
  }
};

// @desc    Create a new lead (with duplicate prevention)
// @route   POST /api/leads
// @access  Private
const createLead = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, company, source, status, priority, notes, nextFollowUpDate } = req.body;

    // Duplicate Prevention - check if email already exists
    const duplicate = await Lead.findOne({ email: email.toLowerCase() });
    if (duplicate) {
      return res.status(400).json({ message: `A lead with the email address ${email} already exists.` });
    }

    const lead = await Lead.create({
      fullName,
      email: email.toLowerCase(),
      phoneNumber,
      company,
      source,
      status,
      priority,
      notes,
      nextFollowUpDate: nextFollowUpDate || null,
      assignedTo: canManageLeads(req.admin) && assignedTo ? assignedTo : null,
      stage: stage || status,
    });

    // Create Initial System Note
    await FollowUp.create({
      leadId: lead._id,
      note: 'Lead created in system.',
      author: req.admin.name,
      type: 'system',
    });

    // If initial notes were provided, save them as the first follow-up note
    if (notes && notes.trim() !== '') {
      await FollowUp.create({
        leadId: lead._id,
        note: notes,
        author: req.admin.name,
        type: 'note',
      });
    }

    await logActivity('Lead Created', `Lead ${lead.fullName} (${lead.company || 'No Company'}) was created.`, req, lead._id);

    if (lead.assignedTo) {
      await Notification.create({
        userId: lead.assignedTo,
        title: 'New lead assigned',
        message: `${lead.fullName} was assigned to you.`,
        type: 'assignment',
        link: `/leads/${lead._id}`,
      });
    }

    res.status(201).json(lead);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating lead' });
  }
};

// @desc    Update lead details (and add system note on status/priority changes)
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = async (req, res) => {
  try {
    const { fullName, email, phoneNumber, company, source, status, priority, notes, nextFollowUpDate, assignedTo, stage } = req.body;

    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    // If email is changing, check for duplicates
    if (email && email.toLowerCase() !== lead.email) {
      const duplicate = await Lead.findOne({ email: email.toLowerCase() });
      if (duplicate) {
        return res.status(400).json({ message: `A lead with email ${email} already exists.` });
      }
    }

    const oldStatus = lead.status;
    const oldPriority = lead.priority;

    lead.fullName = fullName || lead.fullName;
    lead.email = email ? email.toLowerCase() : lead.email;
    lead.phoneNumber = phoneNumber !== undefined ? phoneNumber : lead.phoneNumber;
    lead.company = company !== undefined ? company : lead.company;
    lead.source = source || lead.source;
    lead.status = status || lead.status;
    lead.priority = priority || lead.priority;
    lead.notes = notes !== undefined ? notes : lead.notes;
    lead.nextFollowUpDate = nextFollowUpDate !== undefined ? nextFollowUpDate : lead.nextFollowUpDate;
    lead.assignedTo = canManageLeads(req.admin) && assignedTo !== undefined ? assignedTo : lead.assignedTo;
    lead.stage = stage || lead.stage;

    const updatedLead = await lead.save();

    // Check status change for audit timeline
    if (oldStatus !== updatedLead.status) {
      await FollowUp.create({
        leadId: updatedLead._id,
        note: `Status updated from "${oldStatus}" to "${updatedLead.status}".`,
        author: req.admin.name,
        type: 'status_change',
      });
      await logActivity('Status Changed', `Lead ${updatedLead.fullName} status updated from ${oldStatus} to ${updatedLead.status}.`, req, updatedLead._id);
    }

    // Check priority change
    if (oldPriority !== updatedLead.priority) {
      await FollowUp.create({
        leadId: updatedLead._id,
        note: `Priority changed from "${oldPriority}" to "${updatedLead.priority}".`,
        author: req.admin.name,
        type: 'system',
      });
    }

    if (updatedLead.assignedTo && updatedLead.assignedTo.toString() !== lead.assignedTo?.toString()) {
      await Notification.create({
        userId: updatedLead.assignedTo,
        title: 'Lead reassigned',
        message: `${updatedLead.fullName} was reassigned to you.`,
        type: 'assignment',
        link: `/leads/${updatedLead._id}`,
      });
    }

    await logActivity('Lead Updated', `Lead ${updatedLead.fullName} was updated.`, req, updatedLead._id);

    res.json(updatedLead);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating lead' });
  }
};

// @desc    Delete a lead (and all associated follow-ups)
// @route   DELETE /api/leads/:id
// @access  Private
const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const leadName = lead.fullName;

    // Delete lead
    await Lead.deleteOne({ _id: lead._id });

    // Delete related follow-ups
    await FollowUp.deleteMany({ leadId: lead._id });

    await logActivity('Lead Deleted', `Lead ${leadName} was deleted from the system.`, req);

    res.json({ message: 'Lead and associated history deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting lead' });
  }
};

// @desc    Add a follow-up note to a lead (and schedule next follow-up date)
// @route   POST /api/leads/:id/note
// @access  Private
const addLeadNote = async (req, res) => {
  try {
    const { note, nextFollowUpDate, status } = req.body;

    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    if (!canViewLead(req.admin, lead)) {
      return res.status(403).json({ message: 'Forbidden: you cannot access this lead' });
    }

    // Create follow-up note
    const followUp = await FollowUp.create({
      leadId: lead._id,
      note,
      author: req.admin.name,
      type: 'note',
    });

    // If next follow-up date is provided, update lead
    if (nextFollowUpDate !== undefined) {
      lead.nextFollowUpDate = nextFollowUpDate;
      await FollowUp.create({
        leadId: lead._id,
        note: nextFollowUpDate ? `Scheduled next follow-up for ${new Date(nextFollowUpDate).toLocaleDateString()}` : 'Cleared next follow-up schedule',
        author: req.admin.name,
        type: 'follow_up_scheduled',
      });
    }

    // If status is updated via note
    if (status && status !== lead.status) {
      const oldStatus = lead.status;
      lead.status = status;
      await FollowUp.create({
        leadId: lead._id,
        note: `Status updated via note from "${oldStatus}" to "${status}".`,
        author: req.admin.name,
        type: 'status_change',
      });
      await logActivity('Status Changed', `Lead ${lead.fullName} status updated via note from ${oldStatus} to ${status}.`, req, lead._id);
    }

    await lead.save();
    await logActivity('Note Added', `Added a follow-up note to lead ${lead.fullName}.`, req, lead._id);

    // Retrieve full timeline to return updated dataset
    const timeline = await FollowUp.find({ leadId: lead._id }).sort({ date: 1 });

    res.json({ lead, timeline, newNote: followUp });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding follow-up' });
  }
};

// @desc    Export leads as CSV string
// @route   GET /api/leads/export
// @access  Private
const exportLeads = async (req, res) => {
  try {
    const leads = await Lead.find({}).sort({ createdAt: -1 });

    const csvHeaders = [
      'Full Name',
      'Email',
      'Phone Number',
      'Company',
      'Source',
      'Status',
      'Priority',
      'Notes',
      'Next Follow-Up Date',
      'Created At',
    ].join(',');

    const csvRows = leads.map((lead) => {
      const cleanField = (field) => {
        if (!field) return '""';
        let str = String(field).replace(/"/g, '""'); // Escape double quotes
        return `"${str}"`;
      };

      return [
        cleanField(lead.fullName),
        cleanField(lead.email),
        cleanField(lead.phoneNumber),
        cleanField(lead.company),
        cleanField(lead.source),
        cleanField(lead.status),
        cleanField(lead.priority),
        cleanField(lead.notes),
        cleanField(lead.nextFollowUpDate ? lead.nextFollowUpDate.toISOString() : ''),
        cleanField(lead.createdAt ? lead.createdAt.toISOString() : ''),
      ].join(',');
    });

    const csvContent = [csvHeaders, ...csvRows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads_export.csv');
    res.status(200).send(csvContent);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error exporting leads' });
  }
};

// @desc    Import leads from parsed array (CSV Import)
// @route   POST /api/leads/import
// @access  Private
const importLeads = async (req, res) => {
  try {
    const { leads } = req.body;

    if (!leads || !Array.isArray(leads)) {
      return res.status(400).json({ message: 'Invalid payload: Leads array required.' });
    }

    let successCount = 0;
    let duplicateCount = 0;
    let errorCount = 0;
    const importedLeads = [];

    for (const item of leads) {
      try {
        if (!item.fullName || !item.email) {
          errorCount++;
          continue;
        }

        // Clean values
        const email = item.email.trim().toLowerCase();
        const fullName = item.fullName.trim();
        const phoneNumber = item.phoneNumber ? item.phoneNumber.trim() : '';
        const company = item.company ? item.company.trim() : '';
        const source = ['Website', 'LinkedIn', 'Referral', 'Facebook', 'Instagram', 'Other'].includes(item.source)
          ? item.source
          : 'Website';
        const status = ['New', 'Contacted', 'Follow Up', 'Qualified', 'Converted', 'Lost'].includes(item.status)
          ? item.status
          : 'New';
        const priority = ['Low', 'Medium', 'High'].includes(item.priority) ? item.priority : 'Medium';
        const notes = item.notes ? item.notes.trim() : '';
        const nextFollowUpDate = item.nextFollowUpDate ? new Date(item.nextFollowUpDate) : null;

        // Duplicate prevention
        const existingLead = await Lead.findOne({ email });
        if (existingLead) {
          duplicateCount++;
          continue;
        }

        const newLead = await Lead.create({
          fullName,
          email,
          phoneNumber,
          company,
          source,
          status,
          priority,
          notes,
          nextFollowUpDate: isNaN(Date.parse(nextFollowUpDate)) ? null : nextFollowUpDate,
        });

        // Add Initial Timeline Action
        await FollowUp.create({
          leadId: newLead._id,
          note: 'Lead imported into CRM.',
          author: req.admin.name,
          type: 'system',
        });

        if (notes) {
          await FollowUp.create({
            leadId: newLead._id,
            note: notes,
            author: req.admin.name,
            type: 'note',
          });
        }

        importedLeads.push(newLead);
        successCount++;
      } catch (err) {
        console.error('Error importing single row:', err.message);
        errorCount++;
      }
    }

    if (successCount > 0) {
      await logActivity(
        'Leads Imported',
        `Imported ${successCount} leads successfully (${duplicateCount} skipped as duplicates, ${errorCount} errors).`,
        req
      );
    }

    res.json({
      message: `Import processed. Successfully imported: ${successCount}. Duplicates skipped: ${duplicateCount}. Failed: ${errorCount}.`,
      successCount,
      duplicateCount,
      errorCount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error importing leads' });
  }
};

module.exports = {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  addLeadNote,
  exportLeads,
  importLeads,
};
