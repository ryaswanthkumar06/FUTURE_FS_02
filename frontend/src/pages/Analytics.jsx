import { useEffect, useState } from 'react';
import api from '../services/api';
import {
  TrendingUp,
  BarChart2,
  PieChart as PieIcon,
  Percent,
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from 'recharts';
import { motion } from 'framer-motion';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const response = await api.get('/dashboard');
        setData(response.data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch CRM analytics. Please verify database connection.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="h-[calc(100vh-10rem)] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary-500"></div>
          <p className="text-slate-400 font-medium">Aggregating CRM charts and aggregates...</p>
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

  const { summary, charts } = data;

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
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
          CRM Analytics Engine
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Historical growth trajectories, source validation, and pipeline health ratios.
        </p>
      </div>

      {/* Analytics Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-500/5 to-teal-500/5"
        >
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Percent className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Conversion Rate</span>
            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{summary.conversionRate}%</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">Ratio of Converted to Total leads</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-l-4 border-l-primary-500 bg-gradient-to-br from-primary-500/5 to-indigo-500/5"
        >
          <div className="p-3 bg-primary-500/10 text-primary-600 dark:text-primary-400 rounded-xl">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Closed Deals</span>
            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{summary.convertedLeads}</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">Leads transitioned to paying contracts</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-l-4 border-l-rose-500 bg-gradient-to-br from-rose-500/5 to-red-500/5"
        >
          <div className="p-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-xl">
            <BarChart2 className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Lost Deals</span>
            <h4 className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{summary.lostLeads}</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">Leads closed without contract signature</p>
          </div>
        </motion.div>
      </div>

      {/* Graphs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads by Source */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="glass-card p-6 rounded-2xl"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center space-x-2">
            <BarChart2 className="h-5 w-5 text-primary-500" />
            <span>Acquisition Sources</span>
          </h3>

          <div className="h-72 w-full">
            {charts.leadsBySource.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.leadsBySource} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartThemeClass === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: chartThemeClass === 'dark' ? '#141421' : '#ffffff',
                      border: chartThemeClass === 'dark' ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.05)',
                      borderRadius: '8px',
                      color: chartThemeClass === 'dark' ? '#f1f5f9' : '#1e293b'
                    }}
                  />
                  <Bar dataKey="value" fill="#8b5cf6" radius={[6, 6, 0, 0]} maxBarSize={45}>
                    {charts.leadsBySource.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#8b5cf6' : '#6366f1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                No source distribution data found.
              </div>
            )}
          </div>
        </motion.div>

        {/* Lead Status Pie */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="glass-card p-6 rounded-2xl"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center space-x-2">
            <PieIcon className="h-5 w-5 text-indigo-500" />
            <span>Pipeline Funnel Details</span>
          </h3>

          <div className="h-72 w-full flex flex-col sm:flex-row items-center justify-around">
            <div className="h-56 w-56 relative flex items-center justify-center">
              {charts.leadsByStatus.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts.leadsByStatus}
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={3}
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
                <div className="text-slate-400 text-xs">No status data</div>
              )}
              {charts.leadsByStatus.length > 0 && (
                <div className="absolute text-center">
                  <span className="text-2xl font-extrabold text-slate-800 dark:text-white">
                    {summary.totalLeads}
                  </span>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Volume</p>
                </div>
              )}
            </div>

            {/* List custom legend panel */}
            <div className="space-y-2 mt-4 sm:mt-0 font-medium">
              {charts.leadsByStatus.map((entry) => (
                <div key={entry.name} className="flex items-center space-x-3 text-xs">
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: getStatusColor(entry.name) }}
                  />
                  <span className="text-slate-700 dark:text-slate-300 w-20 capitalize">{entry.name}</span>
                  <span className="text-slate-400 font-bold text-right w-8">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Growth Rate Trend */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="lg:col-span-2 glass-card p-6 rounded-2xl"
        >
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-indigo-500" />
            <span>Growth Trajectory Trendline</span>
          </h3>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.monthlyGrowth} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                <Line
                  type="monotone"
                  dataKey="leads"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  activeDot={{ r: 6 }}
                  dot={{ strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;
