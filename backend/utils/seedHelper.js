const Admin = require('../models/Admin');
const Lead = require('../models/Lead');
const FollowUp = require('../models/FollowUp');
const ActivityLog = require('../models/ActivityLog');

const mockLeads = [
  {
    fullName: 'Jane Doe',
    email: 'jane.doe@acme.com',
    phoneNumber: '+1 555-0199',
    company: 'Acme Corporation',
    source: 'Website',
    status: 'New',
    priority: 'High',
    notes: 'Inquired about enterprise custom features.',
    createdAt: new Date('2026-01-10T10:00:00Z'),
  },
  {
    fullName: 'John Smith',
    email: 'john.smith@techflow.io',
    phoneNumber: '+1 555-0144',
    company: 'TechFlow',
    source: 'LinkedIn',
    status: 'Contacted',
    priority: 'Medium',
    notes: 'Sent initial pricing details. Waiting for feedback.',
    createdAt: new Date('2026-02-14T14:30:00Z'),
  },
  {
    fullName: 'Sarah Connor',
    email: 'sconnor@cyberdyne.org',
    phoneNumber: '+1 555-0811',
    company: 'Cyberdyne Systems',
    source: 'Referral',
    status: 'Follow Up',
    priority: 'High',
    notes: 'Schedule follow-up call on security guidelines next week.',
    nextFollowUpDate: new Date('2026-06-25T09:00:00Z'),
    createdAt: new Date('2026-03-05T09:15:00Z'),
  },
  {
    fullName: 'Bruce Wayne',
    email: 'bruce@wayneenterprises.com',
    phoneNumber: '+1 555-1939',
    company: 'Wayne Enterprises',
    source: 'Other',
    status: 'Converted',
    priority: 'High',
    notes: 'Closed corporate licensing deal for all subsidiaries.',
    createdAt: new Date('2026-03-20T16:00:00Z'),
  },
  {
    fullName: 'Peter Parker',
    email: 'pparker@dailybugle.net',
    phoneNumber: '+1 555-0162',
    company: 'Daily Bugle',
    source: 'Facebook',
    status: 'Lost',
    priority: 'Low',
    notes: 'No response to emails or calls. Mark as cold.',
    createdAt: new Date('2026-04-02T11:00:00Z'),
  },
  {
    fullName: 'Tony Stark',
    email: 'tony@starkindustries.com',
    phoneNumber: '+1 555-3000',
    company: 'Stark Industries',
    source: 'Website',
    status: 'Converted',
    priority: 'High',
    notes: 'Agreement signed. Transitioning to onboarding team.',
    createdAt: new Date('2026-04-18T10:45:00Z'),
  },
  {
    fullName: 'Clark Kent',
    email: 'ckent@dailyplanet.com',
    phoneNumber: '+1 555-7777',
    company: 'Daily Planet',
    source: 'Referral',
    status: 'Qualified',
    priority: 'Medium',
    notes: 'Demo complete. Fits the criteria. Draft contract proposal.',
    nextFollowUpDate: new Date('2026-06-28T14:00:00Z'),
    createdAt: new Date('2026-05-02T13:20:00Z'),
  },
  {
    fullName: 'Diana Prince',
    email: 'diana@themyscira.gov',
    phoneNumber: '+1 555-8888',
    company: 'Themyscira Antiques',
    source: 'Instagram',
    status: 'New',
    priority: 'Low',
    notes: 'Expressed interest in historical database sync solutions.',
    createdAt: new Date('2026-05-15T08:50:00Z'),
  },
  {
    fullName: 'Barry Allen',
    email: 'ballen@centralcitypd.gov',
    phoneNumber: '+1 555-0100',
    company: 'Central City Lab',
    source: 'LinkedIn',
    status: 'Contacted',
    priority: 'Low',
    notes: 'Requested info regarding speed-of-processing capabilities.',
    createdAt: new Date('2026-06-01T15:30:00Z'),
  },
  {
    fullName: 'Arthur Curry',
    email: 'acurry@atlantis.org',
    phoneNumber: '+1 555-0900',
    company: 'Atlantis Marine Dev',
    source: 'Website',
    status: 'Follow Up',
    priority: 'Medium',
    notes: 'Needs confirmation on underwater sever setup specs.',
    nextFollowUpDate: new Date('2026-07-02T10:00:00Z'),
    createdAt: new Date('2026-06-10T12:00:00Z'),
  },
  {
    fullName: 'Natasha Romanoff',
    email: 'natasha@shield.gov',
    phoneNumber: '+1 555-9911',
    company: 'SHIELD',
    source: 'Referral',
    status: 'Qualified',
    priority: 'High',
    notes: 'Passed initial procurement validation check.',
    createdAt: new Date('2026-06-18T14:20:00Z'),
  }
];

const seedDatabase = async () => {
  try {
    // Clear existing collections
    console.log('Clearing existing database collections...');
    await Admin.deleteMany({});
    await Lead.deleteMany({});
    await FollowUp.deleteMany({});
    await ActivityLog.deleteMany({});

    // Create Admin User
    console.log('Seeding Admin user...');
    const admin = await Admin.create({
      name: 'Super Admin',
      email: 'admin@crm.com',
      password: 'AdminPassword123!',
      role: 'Admin',
    });

    await Admin.create({
      name: 'Sales Manager',
      email: 'manager@crm.com',
      password: 'ManagerPassword123!',
      role: 'Sales Manager',
    });

    await Admin.create({
      name: 'Sales Executive',
      email: 'executive@crm.com',
      password: 'ExecutivePassword123!',
      role: 'Sales Executive',
    });
    console.log(`Admin user created: admin@crm.com / AdminPassword123!`);

    // Create Mock Leads
    console.log('Seeding mock leads...');
    for (const leadData of mockLeads) {
      const createdLead = await Lead.create(leadData);

      // Add system timeline logging for lead creation
      await FollowUp.create({
        leadId: createdLead._id,
        note: 'Lead created via database seeder.',
        author: admin.name,
        type: 'system',
        date: new Date(createdLead.createdAt.getTime() + 1000), // 1 second after
      });

      // Add actual note log if notes exist
      if (createdLead.notes) {
        await FollowUp.create({
          leadId: createdLead._id,
          note: createdLead.notes,
          author: admin.name,
          type: 'note',
          date: new Date(createdLead.createdAt.getTime() + 5000), // 5 seconds after
        });
      }

      // Add follow-up scheduled event if scheduled
      if (createdLead.nextFollowUpDate) {
        await FollowUp.create({
          leadId: createdLead._id,
          note: `Scheduled next follow-up call.`,
          author: admin.name,
          type: 'follow_up_scheduled',
          date: new Date(createdLead.createdAt.getTime() + 10000),
        });
      }

      // If status is not 'New', add transition note
      if (createdLead.status !== 'New') {
        await FollowUp.create({
          leadId: createdLead._id,
          note: `Status updated to "${createdLead.status}".`,
          author: admin.name,
          type: 'status_change',
          date: new Date(createdLead.createdAt.getTime() + 100000),
        });
      }

      // Create activity logs for dashboard feed
      await ActivityLog.create({
        action: 'Lead Created',
        details: `Lead ${createdLead.fullName} (${createdLead.company || 'No Company'}) was created.`,
        adminName: admin.name,
        leadId: createdLead._id,
        createdAt: createdLead.createdAt,
      });

      if (createdLead.status !== 'New') {
        await ActivityLog.create({
          action: 'Status Changed',
          details: `Lead ${createdLead.fullName} status updated to ${createdLead.status}.`,
          adminName: admin.name,
          leadId: createdLead._id,
          createdAt: new Date(createdLead.createdAt.getTime() + 100000),
        });
      }
    }

    console.log(`Successfully seeded ${mockLeads.length} leads and activity records.`);
    return true;
  } catch (error) {
    console.error('Error seeding database:', error.message);
    throw error;
  }
};

module.exports = { seedDatabase };
