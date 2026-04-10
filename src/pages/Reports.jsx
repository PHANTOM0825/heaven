import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Download, TrendingUp, BarChart2, PieChart as PieIcon, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLastNEntries, exportAllData } from '../utils/storage';
import { InsightCard, EmptyState } from '../components/ui/UIComponents';

const EMOTION_COLORS = {
  Joy: '#FCD34D', Trust: '#6EE7B7', Fear: '#86EFAC', Surprise: '#93C5FD',
  Sadness: '#818CF8', Disgust: '#C4B5FD', Anger: '#FCA5A5', Anticipation: '#FBB74B',
};

const CHART_COLORS = {
  mood:    '#6366f1',
  energy:  '#F59E0B',
  sleep:   '#14b8a6',
  stress:  '#EF4444',
  anxiety: '#a855f7',
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-xs space-y-1 shadow-xl border-0">
      <p className="font-bold text-slate-800 dark:text-white mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
}

export default function Reports() {
  const { insights, entries: allEntries, journals } = useApp();
  const entries = getLastNEntries(allEntries, 7);

  const chartData = useMemo(() =>
    entries.map(e => ({
      date: new Date(e.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
      Mood:    e.mood,
      Energy:  e.energy,
      Sleep:   e.sleep,
      Stress:  e.stress,
      Anxiety: e.anxiety,
    })), [entries]);

  const emotionData = useMemo(() => {
    const counts = {};
    entries.forEach(e => {
      if (e.emotion) counts[e.emotion] = (counts[e.emotion] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [entries]);

  const avgMetrics = useMemo(() => {
    if (!entries.length) return null;
    const sum = (k) => entries.reduce((s, e) => s + (Number(e[k]) || 0), 0);
    return {
      mood:    (sum('mood')    / entries.length).toFixed(1),
      energy:  (sum('energy')  / entries.length).toFixed(1),
      sleep:   (sum('sleep')   / entries.length).toFixed(1),
      stress:  (sum('stress')  / entries.length).toFixed(1),
      anxiety: (sum('anxiety') / entries.length).toFixed(1),
    };
  }, [entries]);

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={BarChart2}
        title="No data yet"
        description="Complete at least one daily check-in to see your weekly trends and insights."
      />
    );
  }

  return (
    <div className="space-y-8">

      {/* Summary row */}
      {avgMetrics && (
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 sm:grid-cols-5 gap-3"
        >
          {Object.entries(avgMetrics).map(([key, val]) => (
            <div key={key} className="glass-card p-4 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium capitalize">{key}</p>
              <p className="text-2xl font-bold mt-1" style={{ color: CHART_COLORS[key] }}>{val}</p>
              <p className="text-xs text-slate-400">7d avg</p>
            </div>
          ))}
        </motion.div>
      )}

      {/* Mood & Energy Line Chart */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary-500" />
          <h3 className="font-bold text-slate-800 dark:text-white">Mood & Energy Trends</h3>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:[&>line]:stroke-slate-700" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="Mood"   stroke={CHART_COLORS.mood}   strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="Energy" stroke={CHART_COLORS.energy} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} strokeDasharray="5 3" />
          </LineChart>
        </ResponsiveContainer>
      </motion.section>

      {/* Stress vs Sleep Bar Chart */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 className="w-5 h-5 text-calm-500" />
          <h3 className="font-bold text-slate-800 dark:text-white">Stress vs Sleep</h3>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Stress" fill={CHART_COLORS.stress}  radius={[4, 4, 0, 0]} />
            <Bar dataKey="Sleep"  fill={CHART_COLORS.sleep}   radius={[4, 4, 0, 0]} />
            <Bar dataKey="Anxiety" fill={CHART_COLORS.anxiety} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.section>

      {/* Emotion Distribution Pie */}
      {emotionData.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <PieIcon className="w-5 h-5 text-lavender-500" />
            <h3 className="font-bold text-slate-800 dark:text-white">Emotion Distribution</h3>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={emotionData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={40}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {emotionData.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={EMOTION_COLORS[entry.name] || `hsl(${i * 45}, 65%, 65%)`}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.section>
      )}

      {/* AI Insights */}
      {insights.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-primary-500" />
            <h3 className="font-bold text-slate-800 dark:text-white">AI-Generated Insights</h3>
          </div>
          <div className="space-y-3">
            {insights.map(insight => (
              <InsightCard key={insight.id} insight={insight} />
            ))}
          </div>
        </motion.section>
      )}

      {/* Export */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="flex justify-end"
      >
        <button
          id="reports-export-btn"
          onClick={() => exportAllData(allEntries, journals)}
          className="btn-secondary flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export Data (JSON)
        </button>
      </motion.div>
    </div>
  );
}
