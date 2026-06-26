import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, color = 'primary', delay = 0 }) => {
  const colorSchemes = {
    primary: {
      bg: 'bg-primary-500/10 text-primary-600 dark:text-primary-400',
      border: 'border-primary-500/20',
      gradient: 'from-primary-500/5 to-indigo-500/5',
    },
    emerald: {
      bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      border: 'border-emerald-500/20',
      gradient: 'from-emerald-500/5 to-teal-500/5',
    },
    amber: {
      bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      border: 'border-amber-500/20',
      gradient: 'from-amber-500/5 to-orange-500/5',
    },
    sky: {
      bg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
      border: 'border-sky-500/20',
      gradient: 'from-sky-500/5 to-blue-500/5',
    },
    rose: {
      bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
      border: 'border-rose-500/20',
      gradient: 'from-rose-500/5 to-red-500/5',
    },
  };

  const scheme = colorSchemes[color] || colorSchemes.primary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`glass-card p-6 rounded-2xl border ${scheme.border} relative overflow-hidden bg-gradient-to-br ${scheme.gradient}`}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {title}
          </p>
          <h3 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-white">
            {value}
          </h3>
        </div>
        <div className={`p-4 rounded-2xl ${scheme.bg}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
