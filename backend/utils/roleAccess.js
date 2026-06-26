const getLeadQueryForUser = (user) => {
  if (!user) {
    return { _id: null };
  }

  if (user.role === 'Sales Executive') {
    return { assignedTo: user._id };
  }

  return {};
};

const canManageLeads = (user) => {
  return ['Admin', 'Sales Manager'].includes(user?.role);
};

const canViewLead = (user, lead) => {
  if (!user) {
    return false;
  }

  if (canManageLeads(user)) {
    return true;
  }

  if (user.role === 'Sales Executive') {
    const assignedTo = lead?.assignedTo ? lead.assignedTo.toString() : '';
    return assignedTo === user._id?.toString();
  }

  return false;
};

module.exports = {
  getLeadQueryForUser,
  canManageLeads,
  canViewLead,
};
