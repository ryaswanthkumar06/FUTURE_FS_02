import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LeadModal = ({ isOpen, onClose, lead = null, onSaveSuccess }) => {
  const [submitting, setSubmitting] = useState(false);
  const { admin, users } = useAuth();
  const isEditMode = !!lead;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      company: '',
      source: 'Website',
      status: 'New',
      priority: 'Medium',
      notes: '',
      nextFollowUpDate: '',
      assignedTo: '',
      stage: 'New',
    },
  });

  // Populate form if editing
  useEffect(() => {
    if (lead) {
      reset({
        fullName: lead.fullName || '',
        email: lead.email || '',
        phoneNumber: lead.phoneNumber || '',
        company: lead.company || '',
        source: lead.source || 'Website',
        status: lead.status || 'New',
        priority: lead.priority || 'Medium',
        notes: lead.notes || '',
        nextFollowUpDate: lead.nextFollowUpDate
          ? new Date(lead.nextFollowUpDate).toISOString().substring(0, 10)
          : '',
        assignedTo: lead.assignedTo || '',
        stage: lead.stage || lead.status || 'New',
      });
    } else {
      reset({
        fullName: '',
        email: '',
        phoneNumber: '',
        company: '',
        source: 'Website',
        status: 'New',
        priority: 'Medium',
        notes: '',
        nextFollowUpDate: '',
        assignedTo: '',
        stage: 'New',
      });
    }
  }, [lead, isOpen, reset]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    // Standardize empty strings to null or blanks
    const payload = {
      ...data,
      nextFollowUpDate: data.nextFollowUpDate ? new Date(data.nextFollowUpDate).toISOString() : null,
      assignedTo: data.assignedTo || null,
      stage: data.stage || data.status,
    };

    try {
      if (isEditMode) {
        await api.put(`/leads/${lead._id}`, payload);
        toast.success('Lead updated successfully!');
      } else {
        await api.post('/leads', payload);
        toast.success('Lead created successfully!');
      }
      onSaveSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Error occurred while saving lead data.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          {/* Backdrop click close */}
          <div className="absolute inset-0" onClick={onClose} />

          {/* Modal Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-2xl bg-white dark:bg-darkbg-100 rounded-2xl border border-slate-200/50 dark:border-white/5 p-6 shadow-2xl z-10 relative max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-white/5 mb-6">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {isEditMode ? 'Modify Lead Information' : 'Register New Lead'}
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500 dark:text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Row 1: Name and Email */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter name"
                    className={`w-full p-2.5 glass-input text-sm ${errors.fullName ? 'border-red-500' : ''}`}
                    {...register('fullName', { required: 'Full name is required' })}
                  />
                  {errors.fullName && <p className="text-xs text-red-500">{errors.fullName.message}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    placeholder="example@domain.com"
                    className={`w-full p-2.5 glass-input text-sm ${errors.email ? 'border-red-500' : ''}`}
                    {...register('email', {
                      required: 'Email address is required',
                      pattern: {
                        value: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                        message: 'Enter a valid email address',
                      },
                    })}
                  />
                  {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                </div>
              </div>

              {/* Row 2: Phone and Company */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="+1 (555) 000-0000"
                    className="w-full p-2.5 glass-input text-sm"
                    {...register('phoneNumber')}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Company Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter company name"
                    className="w-full p-2.5 glass-input text-sm"
                    {...register('company')}
                  />
                </div>
              </div>

              {/* Row 3: Source, Status, Priority */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Lead Source
                  </label>
                  <select className="w-full p-2.5 glass-input text-sm" {...register('source')}>
                    <option value="Website">Website</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Referral">Referral</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Pipeline Status
                  </label>
                  <select className="w-full p-2.5 glass-input text-sm" {...register('status')}>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Follow Up">Follow Up</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Converted">Converted</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Priority Level
                  </label>
                  <select className="w-full p-2.5 glass-input text-sm" {...register('priority')}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              {/* Row 4: Assignment & Stage */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {['Admin', 'Sales Manager'].includes(admin?.role) && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Assign To
                    </label>
                    <select className="w-full p-2.5 glass-input text-sm" {...register('assignedTo')}>
                      <option value="">Unassigned</option>
                      {users.filter((user) => user.role === 'Sales Executive').map((user) => (
                        <option key={user._id} value={user._id}>{user.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Kanban Stage
                  </label>
                  <select className="w-full p-2.5 glass-input text-sm" {...register('stage')}>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Proposal">Proposal</option>
                    <option value="Won">Won</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
              </div>

              {/* Row 5: Next Follow-up Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Next Follow-Up Date
                  </label>
                  <input
                    type="date"
                    className="w-full p-2.5 glass-input text-sm"
                    {...register('nextFollowUpDate')}
                  />
                </div>
              </div>

              {/* Row 6: Notes */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Initial Notes
                </label>
                <textarea
                  placeholder="Record summary details about this lead contact..."
                  rows={4}
                  className="w-full p-2.5 glass-input text-sm resize-none"
                  {...register('notes')}
                />
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200/50 dark:border-white/5 mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 border border-slate-200 dark:border-white/10 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-sm font-medium shadow-md shadow-primary-500/10 hover:shadow-primary-500/20 transition-all flex items-center space-x-1.5 disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <span>Save Lead</span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LeadModal;
