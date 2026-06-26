import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import LeadModal from '../components/LeadModal';
import { toast } from 'react-toastify';
import {
  ArrowLeft,
  Calendar,
  MessageSquare,
  RefreshCw,
  Trash2,
  Edit,
  User,
  Mail,
  Phone,
  Building,
  Tag,
  Compass,
  AlertTriangle,
  Play,
  Send,
  Plus
} from 'lucide-react';
import { motion } from 'framer-motion';

const LeadDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [lead, setLead] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Note form state
  const [newNote, setNewNote] = useState('');
  const [updateStatus, setUpdateStatus] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  // Edit modal state
  const [modalOpen, setModalOpen] = useState(false);

  const fetchLeadDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/leads/${id}`);
      setLead(response.data.lead);
      setTimeline(response.data.timeline);
      setUpdateStatus(response.data.lead.status);
    } catch (err) {
      console.error(err);
      setError('Lead not found or connection lost.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadDetails();
  }, [id]);

  // Handle note submission
  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) {
      toast.warning('Please enter note content.');
      return;
    }

    setSubmittingNote(true);
    try {
      const payload = {
        note: newNote.trim(),
        status: updateStatus !== lead.status ? updateStatus : undefined,
        nextFollowUpDate: scheduleDate ? new Date(scheduleDate).toISOString() : undefined,
      };

      const response = await api.post(`/leads/${id}/note`, payload);
      toast.success('Note logged successfully!');
      
      // Update state immediately
      setLead(response.data.lead);
      setTimeline(response.data.timeline);
      
      // Reset form
      setNewNote('');
      setScheduleDate('');
    } catch (err) {
      console.error(err);
      toast.error('Failed to submit follow-up note.');
    } finally {
      setSubmittingNote(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to permanently delete lead "${lead.fullName}"?`)) {
      return;
    }

    try {
      await api.delete(`/leads/${id}`);
      toast.success('Lead successfully deleted.');
      navigate('/leads');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete lead.');
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-10rem)] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500"></div>
          <p className="text-slate-400 font-medium">Fetching lead lifecycle details...</p>
        </div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="max-w-md mx-auto my-12 text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">Lead Details Not Found</h3>
        <p className="text-slate-500 text-sm">{error || 'Unable to locate lead.'}</p>
        <Link
          to="/leads"
          className="inline-flex items-center space-x-1 text-sm font-semibold text-primary-500 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to list</span>
        </Link>
      </div>
    );
  }

  // Get status color helper
  const getStatusBadge = (status) => {
    const classes = {
      'New': 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
      'Contacted': 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      'Follow Up': 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      'Qualified': 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
      'Converted': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      'Lost': 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    };
    return (
      <span className={`px-3 py-1 text-xs font-bold rounded-full border ${classes[status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
        {status}
      </span>
    );
  };

  // Get priority color helper
  const getPriorityBadge = (priority) => {
    const classes = {
      'Low': 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-400',
      'Medium': 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
      'High': 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    };
    return (
      <span className={`px-3 py-1 text-xs font-bold rounded-full ${classes[priority] || 'bg-slate-100 text-slate-600'}`}>
        {priority} Priority
      </span>
    );
  };

  // Get timeline event style helper
  const getTimelineIconStyle = (type) => {
    switch (type) {
      case 'system':
        return 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400';
      case 'status_change':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
      case 'follow_up_scheduled':
        return 'bg-primary-500/10 text-primary-600 dark:text-primary-400';
      default:
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Back button link */}
      <div>
        <Link
          to="/leads"
          className="inline-flex items-center space-x-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Database</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Lead Summary Card */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 rounded-2xl border border-slate-200/50 dark:border-white/5"
          >
            {/* Header info */}
            <div className="flex flex-col items-center text-center pb-6 border-b border-slate-200/50 dark:border-white/5 mb-6">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 text-white flex items-center justify-center font-bold text-2xl mb-3 shadow-lg shadow-primary-500/20">
                {lead.fullName.charAt(0).toUpperCase()}
              </div>
              <h3 className="text-xl font-extrabold text-slate-800 dark:text-white">{lead.fullName}</h3>
              <p className="text-xs text-slate-400 mt-1 uppercase font-bold tracking-wider">{lead.company || 'Private Practice'}</p>
              
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                {getStatusBadge(lead.status)}
                {getPriorityBadge(lead.priority)}
              </div>
            </div>

            {/* General details list */}
            <div className="space-y-4.5 text-sm">
              <div className="flex items-center space-x-3">
                <Mail className="h-4.5 w-4.5 text-slate-400" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Email</span>
                  <a href={`mailto:${lead.email}`} className="font-medium text-slate-700 dark:text-slate-200 hover:underline truncate block">
                    {lead.email}
                  </a>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="h-4.5 w-4.5 text-slate-400" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Phone</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {lead.phoneNumber || <span className="opacity-40">Not provided</span>}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Building className="h-4.5 w-4.5 text-slate-400" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Company</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {lead.company || <span className="opacity-40">Not registered</span>}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Compass className="h-4.5 w-4.5 text-slate-400" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Source</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {lead.source}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="h-4.5 w-4.5 text-slate-400" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Next Follow-Up</span>
                  {lead.nextFollowUpDate ? (
                    <span className="font-semibold text-primary-500">
                      {new Date(lead.nextFollowUpDate).toLocaleDateString()}
                    </span>
                  ) : (
                    <span className="text-slate-400 opacity-40">None Scheduled</span>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Tag className="h-4.5 w-4.5 text-slate-400" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Registered On</span>
                  <span className="font-medium text-slate-500">
                    {new Date(lead.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit / Delete actions */}
            <div className="grid grid-cols-2 gap-2 mt-8 pt-6 border-t border-slate-200/50 dark:border-white/5">
              <button
                onClick={() => setModalOpen(true)}
                className="flex items-center justify-center space-x-2 py-2.5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 rounded-xl text-sm font-semibold transition-all"
              >
                <Edit className="h-4 w-4" />
                <span>Modify</span>
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center justify-center space-x-2 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-900/20 rounded-xl text-sm font-semibold transition-all"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Notes and Chronological Activities */}
        <div className="lg:col-span-2 space-y-6">
          {/* Note Form panel */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 rounded-2xl border border-slate-200/50 dark:border-white/5"
          >
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-primary-500" />
              <span>Log Follow-Up Operation</span>
            </h3>

            <form onSubmit={handleNoteSubmit} className="space-y-4">
              <textarea
                placeholder="Enter details of your follow-up discussion, call notes, or client updates..."
                rows={3}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="w-full p-3 glass-input text-sm resize-none"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Update status */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Update Lead Status
                  </label>
                  <select
                    value={updateStatus}
                    onChange={(e) => setUpdateStatus(e.target.value)}
                    className="w-full p-2.5 glass-input text-xs font-semibold cursor-pointer"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Follow Up">Follow Up</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Converted">Converted</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>

                {/* Schedule next follow up date */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Schedule Next Call (Optional)
                  </label>
                  <input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="w-full p-2.5 glass-input text-xs cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={submittingNote || !newNote.trim()}
                  className="px-5 py-2.5 bg-primary-500 hover:bg-primary-600 disabled:bg-slate-300 dark:disabled:bg-white/5 text-white rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md shadow-primary-500/10"
                >
                  {submittingNote ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Log Activity Note</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>

          {/* Chronological Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass-card p-6 rounded-2xl border border-slate-200/50 dark:border-white/5"
          >
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">
              Timeline History
            </h3>

            <div className="relative border-l-2 border-slate-200/50 dark:border-white/5 pl-6 ml-3 space-y-6">
              {timeline && timeline.length > 0 ? (
                timeline.map((event) => (
                  <div key={event._id} className="relative">
                    {/* Timeline Node Dot */}
                    <span className={`absolute left-[-37px] top-1.5 h-6.5 w-6.5 rounded-full border border-slate-200 dark:border-darkbg-100 flex items-center justify-center ${getTimelineIconStyle(event.type)} shadow-sm`}>
                      <span className="text-[10px] font-bold">
                        {event.type === 'status_change' && 'S'}
                        {event.type === 'follow_up_scheduled' && 'F'}
                        {event.type === 'system' && 'L'}
                        {event.type === 'note' && 'N'}
                      </span>
                    </span>

                    {/* Timeline Event Content */}
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 text-xs">
                        <span className="font-bold text-slate-500 dark:text-slate-400">
                          {event.author}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="text-slate-400">
                          {new Date(event.date).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 bg-slate-50/50 dark:bg-white/[0.01] p-3 rounded-xl border border-slate-200/20 dark:border-white/[0.02] mt-1.5 leading-relaxed">
                        {event.note}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-sm">No lifecycle history logged.</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Edit Modal popup */}
      <LeadModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        lead={lead}
        onSaveSuccess={fetchLeadDetails}
      />
    </div>
  );
};

export default LeadDetails;
