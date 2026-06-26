const test = require('node:test');
const assert = require('node:assert/strict');
const { canManageLeads, canViewLead, getLeadQueryForUser } = require('../utils/roleAccess');

test('admins and managers can manage leads', () => {
  assert.equal(canManageLeads({ role: 'Admin' }), true);
  assert.equal(canManageLeads({ role: 'Sales Manager' }), true);
  assert.equal(canManageLeads({ role: 'Sales Executive' }), false);
});

test('executives can only view assigned leads', () => {
  const executive = { _id: 'user-1', role: 'Sales Executive' };
  assert.equal(canViewLead(executive, { assignedTo: 'user-1' }), true);
  assert.equal(canViewLead(executive, { assignedTo: 'user-2' }), false);
});

test('lead queries filter to assigned leads for executives', () => {
  const executive = { _id: 'user-1', role: 'Sales Executive' };
  assert.deepEqual(getLeadQueryForUser(executive), { assignedTo: 'user-1' });
});
