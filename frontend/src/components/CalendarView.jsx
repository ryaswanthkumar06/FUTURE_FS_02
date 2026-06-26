import { useMemo } from 'react';

const CalendarView = ({ leads, view = 'month' }) => {
  const events = useMemo(() => {
    return leads
      .filter((lead) => lead.nextFollowUpDate)
      .map((lead) => ({
        id: lead._id,
        title: `${lead.fullName} · ${lead.status}`,
        date: new Date(lead.nextFollowUpDate),
      }));
  }, [leads]);

  return (
    <div className="rounded-2xl border border-slate-200/60 dark:border-white/10 bg-white/70 dark:bg-darkbg-100/70 p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-slate-800 dark:text-white">Follow-up Calendar</h4>
        <span className="text-xs uppercase tracking-wider text-slate-400">{view}</span>
      </div>
      <div className="space-y-2">
        {events.length === 0 ? (
          <p className="text-sm text-slate-500">No follow-up dates scheduled yet.</p>
        ) : (
          events.map((event) => (
            <div key={event.id} className="flex items-center justify-between rounded-xl border border-slate-200/70 dark:border-white/10 px-3 py-2">
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-white">{event.title}</p>
                <p className="text-xs text-slate-400">{event.date.toLocaleDateString()}</p>
              </div>
              <span className="text-xs text-primary-500">{event.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CalendarView;
