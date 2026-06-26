import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatCard from '../components/StatCard';
import {
  Users,
  UserPlus,
  PhoneCall,
  UserCheck,
  UserX,
  TrendingUp,
  Clock,
  Calendar,
  AlertCircle,
  Target,
  BarChart3,
  BellRing
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const response = await api.get('/dashboard');
        setData(response.data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch dashboard intelligence. Verify connection to the database.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="h-[calc(100vh-10rem)] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500"></div>
          <p className="text-slate-400 font-medium">Aggregating CRM stats...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card border-red-500/20 p-6 rounded-2xl flex items-center space-x-3 text-red-500 max-w-2xl mx-auto my-12">
        <AlertCircle className="h-6 w-6 flex-shrink-0" />
        <p className="font-medium">{error}</p>
      </div>
    );
  }

  const { summary, charts, recentActivity, notifications } = data;

  // Chart styling colors
  const statusColors = {
    'New': '#38bdf8',       // Sky
    'Contacted': '#fbbf24', // Amber
    'Follow Up': '#c084fc', // Purple
    'Qualified': '#818cf8', // Indigo
    'Converted': '#34d399', // Emerald
    'Lost': '#f87171',      // Rose
  };

  const getStatusColor = (status) => statusColors[status] || '#a78bfa';

  const chartThemeClass = document.body.classList.contains('dark') ? 'dark' : 'light';

  return (
    <div className="space-y-6">
      {/* Welcome header info */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
          CRM Intelligence Summary
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Real-time metrics, status breakdowns, and pipeline operations.
        </p>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Leads"
          value={summary.totalLeads}
          icon={Users}
          color="primary"
          delay={0.0}
        />
        <StatCard
          title="Active Leads"
          value={summary.activeLeads}
          icon={Target}
          color="sky"
          delay={0.05}
        />
        <StatCard
          title="New Leads"
          value={summary.newLeads}
          icon={UserPlus}
          color="sky"
          delay={0.1}
        />
        <StatCard
          title="Follow-ups Today"
          value={summary.followUpsToday}
          icon={BellRing}
          color="amber"
          delay={0.15}
        />
        <StatCard
          title="Won Leads"
          value={summary.wonLeads}
          icon={UserCheck}
          color="emerald"
          delay={0.2}
        />
        <StatCard
          title="Lost Leads"
          value={summary.lostLeads}
          icon={UserX}
          color="rose"
          delay={0.25}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Growth Chart */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="lg:col-span-2 glass-card p-6 rounded-2xl flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-primary-500" />
              <span>Lead Acquisition Growth</span>
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full">
              Conversion rate: {summary.conversionRate}%
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.monthlyGrowth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartThemeClass === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: chartThemeClass === 'dark' ? '#141421' : '#ffffff',
                    border: chartThemeClass === 'dark' ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.05)',
                    borderRadius: '8px',
                    color: chartThemeClass === 'dark' ? '#f1f5f9' : '#1e293b'
                  }}
                />
                <Area type="monotone" dataKey="leads" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorLeads)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Status Distribution Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="glass-card p-6 rounded-2xl flex flex-col justify-between"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
            Pipeline Distribution
          </h3>

          <div className="h-64 w-full relative flex items-center justify-center">
            {charts.leadsByStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.leadsByStatus}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {charts.leadsByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getStatusColor(entry.name)} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: chartThemeClass === 'dark' ? '#141421' : '#ffffff',
                      border: chartThemeClass === 'dark' ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.05)',
                      borderRadius: '8px',
                      color: chartThemeClass === 'dark' ? '#f1f5f9' : '#1e293b'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-400 text-sm">No leads added yet</p>
            )}
            {charts.leadsByStatus.length > 0 && (
              <div className="absolute text-center">
                <span className="text-3xl font-extrabold text-slate-800 dark:text-white">
                  {summary.totalLeads}
                </span>
                <p className="text-xs text-slate-500 uppercase font-semibold">Leads</p>
              </div>
            )}
          </div>

          {/* Legends */}
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-2">
            {charts.leadsByStatus.map((entry) => (
              <div key={entry.name} className="flex items-center space-x-1.5 text-xs">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: getStatusColor(entry.name) }}
                />
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  {entry.name} ({entry.value})
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.35 }} className="glass-card p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-primary-500" />
              <span>Lead Source Mix</span>
            </h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.leadsBySource}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartThemeClass === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.4 }} className="glass-card p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center space-x-2">
              <BellRing className="h-5 w-5 text-amber-500" />
              <span>Notifications</span>
            </h3>
          </div>
          <div className="space-y-3">
            {notifications && notifications.length > 0 ? notifications.map((item) => (
              <div key={item._id} className="rounded-xl border border-slate-200/60 dark:border-white/10 p-3">
                <p className="text-sm font-semibold text-slate-800 dark:text-white">{item.title}</p>
                <p className="text-xs text-slate-500 mt-1">{item.message}</p>
              </div>
            )) : <p className="text-sm text-slate-500">No recent notifications.</p>}
          </div>
        </motion.div>
      </div>

      {/* Activity Log Section */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
        className="glass-card p-6 rounded-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center space-x-2">
            <Clock className="h-5 w-5 text-indigo-500" />
            <span>Audit Trail & Activity Log</span>
          </h3>
          <Link
            to="/leads"
            className="text-xs font-semibold text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
          >
            Manage Leads
          </Link>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/5 max-h-80 overflow-y-auto pr-2">
          {recentActivity && recentActivity.length > 0 ? (
            recentActivity.map((log) => (
              <div key={log._id} className="py-3.5 flex items-start justify-between space-x-4">
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold text-slate-800 dark:text-white">
                      {log.action}
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400">
                      {log.adminName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate-2-lines">
                    {log.details}
                  </p>
                  {log.leadId && (
                    <Link
                      to={`/leads/${log.leadId._id}`}
                      className="inline-block text-[11px] text-primary-500 hover:underline font-medium"
                    >
                      Linked Lead: {log.leadId.fullName}
                    </Link>
                  )}
                </div>
                <div className="text-right text-[11px] text-slate-400 flex items-center space-x-1 whitespace-nowrap">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{new Date(log.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="py-6 text-center text-slate-400 text-sm">
              No recent changes logged. CRM operations are fresh.
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
