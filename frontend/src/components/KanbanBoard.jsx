import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import api from '../services/api';

const stages = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'];

const KanbanBoard = ({ leads, onRefresh }) => {
  const [boardLeads, setBoardLeads] = useState(leads);

  useEffect(() => {
    setBoardLeads(leads);
  }, [leads]);

  const handleDrop = async (stage) => {
    const draggedLeadId = sessionStorage.getItem('draggedLeadId');
    if (!draggedLeadId) return;

    try {
      await api.put(`/leads/${draggedLeadId}`, { stage });
      toast.success('Lead moved to a new stage');
      sessionStorage.removeItem('draggedLeadId');
      onRefresh();
    } catch (error) {
      toast.error('Could not update lead stage');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {stages.map((stage) => (
        <div
          key={stage}
          onDragOver={(event) => event.preventDefault()}
          onDrop={() => handleDrop(stage)}
          className="rounded-2xl border border-slate-200/60 dark:border-white/10 bg-white/70 dark:bg-darkbg-100/70 p-3 min-h-[240px]"
        >
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-slate-800 dark:text-white">{stage}</h4>
            <span className="text-xs text-slate-400">{boardLeads.filter((lead) => (lead.stage || lead.status) === stage).length}</span>
          </div>
          <div className="space-y-2">
            {boardLeads.filter((lead) => (lead.stage || lead.status) === stage).map((lead) => (
              <motion.div
                key={lead._id}
                draggable
                onDragStart={() => sessionStorage.setItem('draggedLeadId', lead._id)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-slate-200/70 bg-slate-50/80 dark:bg-white/5 p-3 shadow-sm"
              >
                <p className="font-semibold text-sm text-slate-800 dark:text-white">{lead.fullName}</p>
                <p className="text-xs text-slate-500">{lead.company || 'No company'}</p>
                <p className="text-[11px] text-slate-400 mt-2">{lead.email}</p>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default KanbanBoard;
