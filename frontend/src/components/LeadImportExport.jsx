import { useState, useRef } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Download, Upload, FileText, X, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LeadImportExport = ({ onImportSuccess }) => {
  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

  // File Upload Parser
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setCsvText(event.target.result);
    };
    reader.onerror = () => {
      toast.error('Failed to read file.');
    };
    reader.readAsText(file);
  };

  // CSV text parsing logic
  const parseCSVText = (text) => {
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (lines.length <= 1) return [];

    // Header column match
    const headers = lines[0].split(',').map((h) => h.replace(/^["']|["']$/g, '').trim());

    const leads = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i]
        .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
        .map((v) => v.replace(/^["']|["']$/g, '').trim());
      
      if (values.length === 0) continue;

      const row = {};
      headers.forEach((header, index) => {
        const val = values[index] || '';
        const normHeader = header.toLowerCase().replace(/[^a-z0-9]/g, '');

        if (normHeader === 'fullname' || normHeader === 'name') {
          row.fullName = val;
        } else if (normHeader === 'email') {
          row.email = val;
        } else if (normHeader === 'phonenumber' || normHeader === 'phone') {
          row.phoneNumber = val;
        } else if (normHeader === 'company') {
          row.company = val;
        } else if (normHeader === 'source') {
          row.source = val;
        } else if (normHeader === 'status') {
          row.status = val;
        } else if (normHeader === 'priority') {
          row.priority = val;
        } else if (normHeader === 'notes' || normHeader === 'note') {
          row.notes = val;
        } else if (normHeader === 'nextfollowupdate' || normHeader === 'followupdate') {
          row.nextFollowUpDate = val;
        }
      });

      if (row.fullName && row.email) {
        leads.push(row);
      }
    }
    return leads;
  };

  // Submit Import Request
  const handleImportSubmit = async (e) => {
    e.preventDefault();
    if (!csvText.trim()) {
      toast.warning('Please upload a file or paste CSV text.');
      return;
    }

    const leads = parseCSVText(csvText);
    if (leads.length === 0) {
      toast.error('No valid leads detected. Ensure "Full Name" and "Email" columns are defined.');
      return;
    }

    setImporting(true);
    try {
      const response = await api.post('/leads/import', { leads });
      toast.success(response.data.message);
      setCsvText('');
      setImportOpen(false);
      onImportSuccess();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Import process failed.');
    } finally {
      setImporting(false);
    }
  };

  // Export CSV Request
  const handleExport = async () => {
    try {
      const response = await api.get('/leads/export', { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `crm_leads_export_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Leads list exported successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Export failed. Check connection.');
    }
  };

  return (
    <div className="flex items-center space-x-2">
      {/* Import button trigger */}
      <button
        onClick={() => setImportOpen(true)}
        className="flex items-center space-x-2 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium transition-colors"
      >
        <Upload className="h-4 w-4" />
        <span className="hidden sm:inline">Import CSV</span>
      </button>

      {/* Export button trigger */}
      <button
        onClick={handleExport}
        className="flex items-center space-x-2 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium transition-colors"
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">Export CSV</span>
      </button>

      {/* Import Modal */}
      <AnimatePresence>
        {importOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setImportOpen(false)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-darkbg-100 rounded-2xl border border-slate-200/50 dark:border-white/5 p-6 shadow-2xl z-10 relative"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-white/5 mb-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center space-x-2">
                  <Upload className="h-5 w-5 text-primary-500" />
                  <span>Import Lead Database</span>
                </h3>
                <button
                  onClick={() => setImportOpen(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500 dark:text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Informative tips */}
              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 rounded-xl text-xs flex items-start space-x-2 mb-4">
                <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <p>
                  Required headers: <b>Full Name</b>, <b>Email</b>. <br />
                  Optional: Phone Number, Company, Source, Status, Priority, Notes, Next Follow-Up Date.
                </p>
              </div>

              <form onSubmit={handleImportSubmit} className="space-y-4">
                {/* File Upload Selector */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Upload CSV File
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="file"
                      accept=".csv"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center space-x-2 px-4 py-2 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 rounded-lg text-sm transition-all"
                    >
                      <FileText className="h-4 w-4" />
                      <span>Choose File...</span>
                    </button>
                    <span className="text-xs text-slate-400 truncate max-w-xs">
                      {fileInputRef.current?.files?.[0]?.name || 'No file selected'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center my-3">
                  <div className="flex-1 border-t border-slate-100 dark:border-white/5" />
                  <span className="mx-3 text-[10px] text-slate-400 uppercase font-bold tracking-wider">or paste content</span>
                  <div className="flex-1 border-t border-slate-100 dark:border-white/5" />
                </div>

                {/* Paste Area */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    CSV Text Data
                  </label>
                  <textarea
                    placeholder="Full Name,Email,Company,Status&#10;Alice Green,alice@green.com,GreenCorp,New&#10;Bob Carter,bob@carter.io,Carter Inc,Contacted"
                    rows={6}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    className="w-full p-2.5 glass-input text-xs font-mono resize-none leading-relaxed"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200/50 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => setImportOpen(false)}
                    className="px-4 py-2 border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={importing}
                    className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm font-medium shadow-md shadow-primary-500/10 hover:shadow-primary-500/20 transition-all flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    {importing ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <span>Execute Import</span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LeadImportExport;
