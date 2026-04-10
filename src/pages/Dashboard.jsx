import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Smile, Zap, Moon, Flame, AlertCircle, Heart, ClipboardList, TrendingUp,
  BookOpen, Plus, Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatCard, InsightCard, EmptyState } from '../components/ui/UIComponents';
import { getLastNEntries } from '../utils/storage';
import AIInsightCard from '../components/AIInsightCard';

const METRIC_CONFIG = [
  { key: 'mood',    label: 'Mood',    icon: Smile,       color: 'primary', unit: '/10' },
  { key: 'energy',  label: 'Energy',  icon: Zap,         color: 'amber',   unit: '/10' },
  { key: 'sleep',   label: 'Sleep',   icon: Moon,        color: 'calm',    unit: 'h'   },
  { key: 'stress',  label: 'Stress',  icon: Flame,       color: 'rose',    unit: '/10' },
  { key: 'anxiety', label: 'Anxiety', icon: AlertCircle, color: 'lavender',unit: '/10' },
];

const stagger = {
  animate: { transition: { staggerChildren: 0.07 } },
};
const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { todayEntry, insights, hasCrisis, entries, showNotification } = useApp();
  const last7 = getLastNEntries(entries, 7);
  const totalDays = entries.length;
  const hasEnoughData = totalDays >= 3;

  return (
    <div className="space-y-8">
      {/* Crisis Banner */}
      {hasCrisis && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 sm:p-5 rounded-2xl border-2 border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 flex items-start gap-4"
        >
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/40 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <p className="font-bold text-red-700 dark:text-red-400">You've been having a difficult time lately</p>
            <p className="text-sm text-red-600 dark:text-red-500 mt-1">
              Remember, it's okay to ask for help. Consider talking to someone you trust, or contacting a mental health professional.
            </p>
          </div>
        </motion.div>
      )}

      {/* Hero welcome */}
      <motion.div variants={stagger} initial="initial" animate="animate" className="grid gap-4">
        <motion.div variants={fadeUp} className="glass-card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white">
                {todayEntry ? 'Great job checking in! 🌟' : 'How are you feeling today?'}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
                {todayEntry
                  ? `You logged: Mood ${todayEntry.mood}/10 · Energy ${todayEntry.energy}/10 · Sleep ${todayEntry.sleep}h`
                  : "Start your daily check-in to track your mental wellness journey."}
              </p>
            </div>
            <button
              onClick={() => navigate('/app/checkin')}
              className="btn-primary flex items-center gap-2 whitespace-nowrap"
              id="dashboard-checkin-btn"
            >
              {todayEntry ? <ClipboardList className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {todayEntry ? 'Update Check-in' : "Today's Check-in"}
            </button>
          </div>
        </motion.div>
      </motion.div>

      {/* Today's Stats */}
      {todayEntry && (
        <section>
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
            Today's Metrics
          </h3>
          <motion.div
            variants={stagger} initial="initial" animate="animate"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
          >
            {METRIC_CONFIG.map(({ key, label, icon, color, unit }) => (
              <motion.div key={key} variants={fadeUp}>
                <StatCard
                  label={label}
                  value={todayEntry[key]}
                  unit={unit}
                  icon={icon}
                  color={color}
                />
              </motion.div>
            ))}
          </motion.div>

          {todayEntry.emotion && (
            <motion.div variants={fadeUp} className="mt-3">
              <div className="glass-card p-4 flex items-center gap-3">
                <span className="text-2xl">🎭</span>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">Current Emotion</p>
                  <p className="font-bold text-slate-800 dark:text-white">
                    {todayEntry.emotion}
                    <span className="ml-2 text-sm font-normal text-slate-500">· Intensity {todayEntry.emotionIntensity}/5</span>
                  </p>
                </div>
                {todayEntry.gratitude && (
                  <div className="ml-auto pl-4 border-l border-slate-200 dark:border-slate-700">
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">Grateful for</p>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[160px]">{todayEntry.gratitude}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </section>
      )}

      {/* Quick actions */}
      {!todayEntry && (
        <motion.div
          variants={stagger} initial="initial" animate="animate"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {[
            { icon: ClipboardList, label: "Daily Check-in", desc: "Log your metrics & emotion", to: '/app/checkin', color: 'from-primary-500 to-primary-600' },
            { icon: BookOpen,      label: "CBT Journal",    desc: "Reflect on your thoughts",  to: '/app/journal',  color: 'from-calm-500 to-calm-600' },
            { icon: TrendingUp,    label: "View Reports",   desc: "See your weekly trends",    to: '/app/reports',  color: 'from-lavender-500 to-lavender-600' },
            { icon: Sparkles,      label: "AI Assistant",   desc: "Get your health action plan",to: '/app/assistant',color: 'from-amber-500 to-rose-500' },
          ].map(({ icon: Icon, label, desc, to, color }) => (
            <motion.button
              key={to}
              variants={fadeUp}
              onClick={() => navigate(to)}
              className="glass-card p-5 text-left hover:shadow-xl transition-shadow duration-300 group"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="font-semibold text-slate-800 dark:text-white">{label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{desc}</p>
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* AI Insights */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-500" />
            AI Insights
          </h3>
          {totalDays > 0 && (
            <span className="text-xs text-slate-400">{totalDays} day{totalDays !== 1 ? 's' : ''} tracked</span>
          )}
        </div>

        {todayEntry && (
          <motion.div variants={fadeUp} className="mb-6">
            <AIInsightCard userData={todayEntry} />
          </motion.div>
        )}

        {insights.length > 0 ? (
          <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-3">
            {insights.slice(0, 4).map(insight => (
              <motion.div key={insight.id} variants={fadeUp}>
                <InsightCard insight={insight} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <EmptyState
            icon={Sparkles}
            title="No insights yet"
            description="Complete your first daily check-in to start seeing AI-generated insights."
            action={
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={() => navigate('/app/checkin')} className="btn-primary text-sm">
                  Start Check-in
                </button>
              </div>
            }
          />
        )}
      </section>

      {/* Streak tracker */}
      {last7.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
            Last 7 Days
          </h3>
          <div className="glass-card p-5">
            <div className="flex items-center gap-2">
              {Array.from({ length: 7 }).map((_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - (6 - i));
                const dateStr = d.toISOString().split('T')[0];
                const entry = entries.find(e => e.date === dateStr);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      title={dateStr}
                      className={`w-full h-8 rounded-lg transition-all duration-200 ${entry
                        ? 'bg-gradient-to-b from-primary-400 to-calm-500'
                        : 'bg-slate-100 dark:bg-slate-800'
                        }`}
                      style={entry ? { opacity: 0.5 + entry.mood / 20 } : {}}
                    />
                    <span className="text-[10px] text-slate-400">
                      {d.toLocaleDateString('en-US', { weekday: 'short' })[0]}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-slate-400 mt-3 text-center">
              Logged {last7.length} of 7 days this week
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
