import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LeadModal from '../components/LeadModal';
import LeadImportExport from '../components/LeadImportExport';
import { toast } from 'react-toastify';
import {
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Filter,
  ArrowUpDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import KanbanBoard from '../components/KanbanBoard';
import CalendarView from '../components/CalendarView';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({
    totalLeads: 0,
    totalPages: 1,
    currentPage: 1,
    pageSize: 10,
  });

  const [loading, setLoading] = useState(true);
  const { admin } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [priority, setPriority] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [viewMode, setViewMode] = useState('table');

  // Modal control states
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  // Fetch leads
  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = {
        search: search.trim() || undefined,
        status: status || undefined,
        source: source || undefined,
        priority: priority || undefined,
        sortBy,
        sortOrder,
        page,
        limit,
      };

      const response = await api.get('/leads', { params });
      setLeads(response.data.leads);
      setPagination(response.data.pagination);
    } catch (err) {
      console.error(err);
      toast.error('Failed to retrieve leads list.');
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch on query change
  useEffect(() => {
    fetchLeads();
  }, [search, status, source, priority, sortBy, sortOrder, page]);

  // Handle delete
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete lead "${name}"?`)) {
      return;
    }

    try {
      await api.delete(`/leads/${id}`);
      toast.success('Lead and associated history deleted.');
      fetchLeads();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete lead.');
    }
  };

  const handleEditClick = (lead) => {
    setSelectedLead(lead);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setSelectedLead(null);
    setModalOpen(true);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  // Status Badge Helper
  const getStatusBadge = (status) => {
    const classes = {
      'New': 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
      'Contacted': 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      'Follow Up': 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
      'Qualified': 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
      'Converted': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      'Lost': 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    };
    return (
      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${classes[status] || 'bg-slate-100 text-slate-600'}`}>
        {status}
      </span>
    );
  };

  // Priority Badge Helper
  const getPriorityBadge = (priority) => {
    const classes = {
      'Low': 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400',
      'Medium': 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
      'High': 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    };
    return (
      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${classes[priority] || 'bg-slate-100 text-slate-600'}`}>
        {priority}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header and Import/Export */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
            Lead Management Console
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Displaying {pagination.totalLeads} active leads across pipeline structures.
          </p>
        </div>

        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <div className="rounded-xl border border-slate-200/70 bg-white/70 p-1 dark:border-white/10 dark:bg-darkbg-100/70">
            <button onClick={() => setViewMode('table')} className={`px-3 py-2 rounded-lg text-sm ${viewMode === 'table' ? 'bg-primary-500 text-white' : 'text-slate-500'}`}>Table</button>
            <button onClick={() => setViewMode('kanban')} className={`px-3 py-2 rounded-lg text-sm ${viewMode === 'kanban' ? 'bg-primary-500 text-white' : 'text-slate-500'}`}>Kanban</button>
            <button onClick={() => setViewMode('calendar')} className={`px-3 py-2 rounded-lg text-sm ${viewMode === 'calendar' ? 'bg-primary-500 text-white' : 'text-slate-500'}`}>Calendar</button>
          </div>
          <LeadImportExport onImportSuccess={fetchLeads} />

          {['Admin', 'Sales Manager'].includes(admin?.role) && (
            <button
            onClick={handleAddClick}
            className="flex items-center space-x-1.5 px-4.5 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-medium shadow-md shadow-primary-500/10 hover:shadow-primary-500/20 transition-all"
          >
            <Plus className="h-4.5 w-4.5" />
            <span>Add Lead</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filters Panel */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200/50 dark:border-white/5 space-y-4 md:space-y-0 md:flex md:items-center md:space-x-4">
        {/* Search */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4.5 w-4.5" />
          </span>
          <input
            type="text"
            placeholder="Search by name, email, or company..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 glass-input text-sm"
          />
        </div>

        {/* Filters Dropdowns */}
        <div className="grid grid-cols-3 gap-2 flex-shrink-0">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="p-2.5 glass-input text-xs font-semibold cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Follow Up">Follow Up</option>
            <option value="Qualified">Qualified</option>
            <option value="Converted">Converted</option>
            <option value="Lost">Lost</option>
          </select>

          <select
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              setPage(1);
            }}
            className="p-2.5 glass-input text-xs font-semibold cursor-pointer"
          >
            <option value="">All Sources</option>
            <option value="Website">Website</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Referral">Referral</option>
            <option value="Facebook">Facebook</option>
            <option value="Instagram">Instagram</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            className="p-2.5 glass-input text-xs font-semibold cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      {/* Leads Views */}
      <div className="glass-card rounded-2xl border border-slate-200/50 dark:border-white/5 overflow-hidden">
        {loading ? (
          <div className="py-24 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500 mx-auto"></div>
            <p className="text-slate-400 text-sm mt-3 animate-pulse">Syncing leads database...</p>
          </div>
        ) : leads.length === 0 ? (
          <div className="py-16 text-center text-slate-500 dark:text-slate-400">
            No leads found matching current filter query parameters.
          </div>
        ) : viewMode === 'kanban' ? (
          <div className="p-4"><KanbanBoard leads={leads} onRefresh={fetchLeads} /></div>
        ) : viewMode === 'calendar' ? (
          <div className="p-4"><CalendarView leads={leads} view="month" /></div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01] text-xs uppercase tracking-wider font-semibold text-slate-400">
                    <th onClick={() => handleSort('fullName')} className="p-4 cursor-pointer hover:text-slate-600 dark:hover:text-white select-none whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        <span>Lead Name</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </div>
                    </th>
                    <th className="p-4 whitespace-nowrap">Company</th>
                    <th onClick={() => handleSort('status')} className="p-4 cursor-pointer hover:text-slate-600 dark:hover:text-white select-none whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        <span>Status</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </div>
                    </th>
                    <th onClick={() => handleSort('priority')} className="p-4 cursor-pointer hover:text-slate-600 dark:hover:text-white select-none whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        <span>Priority</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </div>
                    </th>
                    <th className="p-4 whitespace-nowrap">Source</th>
                    <th onClick={() => handleSort('nextFollowUpDate')} className="p-4 cursor-pointer hover:text-slate-600 dark:hover:text-white select-none whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        <span>Next Follow-Up</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </div>
                    </th>
                    <th onClick={() => handleSort('createdAt')} className="p-4 cursor-pointer hover:text-slate-600 dark:hover:text-white select-none whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        <span>Created</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </div>
                    </th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50 dark:divide-white/5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  {leads.map((lead) => (
                    <tr key={lead._id} className="table-row-hover">
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800 dark:text-white">{lead.fullName}</span>
                          <span className="text-xs text-slate-400 mt-0.5">{lead.email}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-500 dark:text-slate-400">
                        {lead.company || <span className="opacity-30">—</span>}
                      </td>
                      <td className="p-4">{getStatusBadge(lead.status)}</td>
                      <td className="p-4">{getPriorityBadge(lead.priority)}</td>
                      <td className="p-4 text-slate-500 dark:text-slate-400 text-xs font-semibold">{lead.source}</td>
                      <td className="p-4 text-xs font-semibold">
                        {lead.nextFollowUpDate ? (
                          <span className="flex items-center space-x-1 text-primary-500">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{new Date(lead.nextFollowUpDate).toLocaleDateString()}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 opacity-50">Not Scheduled</span>
                        )}
                      </td>
                      <td className="p-4 text-xs text-slate-400">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {lead.assignedTo && (
                            <span className="text-xs text-slate-400">Assigned</span>
                          )}
                          <Link
                            to={`/leads/${lead._id}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-primary-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                            title="View Details"
                          >
                            <Eye className="h-4.5 w-4.5" />
                          </Link>
                          <button
                            onClick={() => handleEditClick(lead)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                            title="Edit Lead"
                          >
                            <Edit2 className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(lead._id, lead.fullName)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                            title="Delete Lead"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block lg:hidden divide-y divide-slate-100 dark:divide-white/5">
              {leads.map((lead) => (
                <div key={lead._id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-white">{lead.fullName}</h4>
                      <p className="text-xs text-slate-400">{lead.email}</p>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <Link
                        to={`/leads/${lead._id}`}
                        className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleEditClick(lead)}
                        className="p-2 rounded-lg bg-slate-50 dark:bg-white/5 text-slate-500 dark:text-slate-400"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Company</span>
                      <span className="font-medium text-slate-600 dark:text-slate-300">{lead.company || '—'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold uppercase tracking-wider block mb-0.5">Source</span>
                      <span className="font-semibold text-slate-600 dark:text-slate-300">{lead.source}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex space-x-1.5">
                      {getStatusBadge(lead.status)}
                      {getPriorityBadge(lead.priority)}
                    </div>
                    <button
                      onClick={() => handleDelete(lead._id, lead.fullName)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between px-6 py-4.5 border-t border-slate-200/50 dark:border-white/5 text-sm font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-white/[0.01]">
              <span className="text-xs">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <div className="flex items-center space-x-1.5">
                <button
                  disabled={pagination.currentPage <= 1}
                  onClick={() => setPage(pagination.currentPage - 1)}
                  className="p-2 border border-slate-200 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  disabled={pagination.currentPage >= pagination.totalPages}
                  onClick={() => setPage(pagination.currentPage + 1)}
                  className="p-2 border border-slate-200 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Form Modal */}
      <LeadModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        lead={selectedLead}
        onSaveSuccess={fetchLeads}
      />
    </div>
  );
};

export default Leads;
