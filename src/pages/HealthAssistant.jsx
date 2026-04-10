import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, ShieldAlert, HeartPulse, MessageSquareText, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateHealthAssistantReport } from '../utils/healthAssistant';
import { AI } from '../utils/smartAssist';

const DEFAULT_INPUT = {
  ageRange: '18-30',
  activityLevel: 'low',
  workStress: 'moderate',
  sleepIssue: 'no',
  panicSymptoms: 'no',
  chronicCondition: 'no',
  selfHarmThoughts: 'no',
};

const RISK_STYLE = {
  low: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400',
  moderate: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400',
  high: 'bg-orange-50 border-orange-200 text-orange-700 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-400',
  critical: 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400',
};

function Badge({ children, tone = 'slate' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    primary: 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
  };

  return <span className={`badge ${tones[tone] || tones.slate}`}>{children}</span>;
}

function MetricChip({ label, value, unit = '' }) {
  return (
    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/40">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-xl font-bold text-slate-800 dark:text-white mt-1">
        {typeof value === 'number' ? value.toFixed(1) : 'N/A'}
        {typeof value === 'number' ? unit : ''}
      </p>
    </div>
  );
}

export default function HealthAssistant() {
  const { entries, journals } = useApp();
  const [healthInput, setHealthInput] = useState(DEFAULT_INPUT);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const [isAsking, setIsAsking] = useState(false);

  const report = useMemo(
    () => generateHealthAssistantReport(entries, journals, healthInput),
    [entries, journals, healthInput]
  );

  const setField = (key, value) => setHealthInput(prev => ({ ...prev, [key]: value }));

  const handleAsk = async () => {
    if (!question.trim()) return;
    setIsAsking(true);
    try {
      const response = await AI.askHealthAssistant(question, report);
      setAnswer(response);
    } catch (error) {
      console.error(error);
      setAnswer("Sorry, I encountered an error processing your query.");
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 sm:p-7"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary-500 font-semibold">Domain AI Support</p>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mt-1 flex items-center gap-2">
              <Bot className="w-6 h-6 text-primary-500" />
              AI Health Assistant
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
              This assistant uses your real check-ins and journals plus your health inputs to provide safe, personalized wellness guidance using our advanced AI.
            </p>
          </div>

          <div className={`px-3 py-2 rounded-xl border text-sm font-semibold ${RISK_STYLE[report.summary.riskLevel] || RISK_STYLE.low}`}>
            Risk Level: {report.summary.riskLevel.toUpperCase()}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
          <MetricChip label="Mood" value={report.summary.avgMood} unit="/10" />
          <MetricChip label="Energy" value={report.summary.avgEnergy} unit="/10" />
          <MetricChip label="Stress" value={report.summary.avgStress} unit="/10" />
          <MetricChip label="Anxiety" value={report.summary.avgAnxiety} unit="/10" />
          <MetricChip label="Sleep" value={report.summary.avgSleep} unit="h" />
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="glass-card p-6"
      >
        <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <HeartPulse className="w-4 h-4 text-calm-500" />
          Health Profile Questions
        </h3>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="text-sm text-slate-600 dark:text-slate-300">
            Age Range
            <select className="input-field mt-1" value={healthInput.ageRange} onChange={e => setField('ageRange', e.target.value)}>
              <option value="13-17">13-17</option>
              <option value="18-30">18-30</option>
              <option value="31-50">31-50</option>
              <option value="51+">51+</option>
            </select>
          </label>

          <label className="text-sm text-slate-600 dark:text-slate-300">
            Activity Level
            <select className="input-field mt-1" value={healthInput.activityLevel} onChange={e => setField('activityLevel', e.target.value)}>
              <option value="low">Low</option>
              <option value="moderate">Moderate</option>
              <option value="high">High</option>
            </select>
          </label>

          <label className="text-sm text-slate-600 dark:text-slate-300">
            Work/Study Stress
            <select className="input-field mt-1" value={healthInput.workStress} onChange={e => setField('workStress', e.target.value)}>
              <option value="low">Low</option>
              <option value="moderate">Moderate</option>
              <option value="high">High</option>
            </select>
          </label>

          <label className="text-sm text-slate-600 dark:text-slate-300">
            Sleep Issues Recently?
            <select className="input-field mt-1" value={healthInput.sleepIssue} onChange={e => setField('sleepIssue', e.target.value)}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </label>

          <label className="text-sm text-slate-600 dark:text-slate-300">
            Panic Symptoms?
            <select className="input-field mt-1" value={healthInput.panicSymptoms} onChange={e => setField('panicSymptoms', e.target.value)}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </label>

          <label className="text-sm text-slate-600 dark:text-slate-300">
            Any Chronic Condition?
            <select className="input-field mt-1" value={healthInput.chronicCondition} onChange={e => setField('chronicCondition', e.target.value)}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </label>

          <label className="text-sm text-slate-600 dark:text-slate-300 sm:col-span-2">
            Any self-harm or suicide thoughts recently?
            <select className="input-field mt-1" value={healthInput.selfHarmThoughts} onChange={e => setField('selfHarmThoughts', e.target.value)}>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </label>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid lg:grid-cols-2 gap-4"
      >
        <div className="glass-card p-5">
          <h3 className="font-bold text-slate-800 dark:text-white text-base mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-500" />
            Possible Condition Signals
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Non-diagnostic risk patterns from your data.</p>

          {report.possibleConditions.length ? (
            <div className="space-y-2">
              {report.possibleConditions.map(item => (
                <div key={item.name} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                  <p className="font-semibold text-sm text-slate-800 dark:text-white">{item.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.why}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No strong warning pattern yet. Keep tracking for better signal quality.</p>
          )}
        </div>

        <div className="glass-card p-5">
          <h3 className="font-bold text-slate-800 dark:text-white text-base mb-3">Current Risk Flags</h3>
          {report.riskFlags.length ? (
            <div className="flex flex-wrap gap-2">
              {report.riskFlags.map(flag => (
                <Badge key={flag}>{flag}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No urgent risk flags detected from your current data.</p>
          )}

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
            Entries analyzed: {report.summary.totalEntries} | Journals analyzed: {report.summary.totalJournals}
          </p>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid xl:grid-cols-3 gap-4"
      >
        <div className="glass-card p-5">
          <h4 className="font-semibold text-slate-800 dark:text-white mb-2">Morning Plan</h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {report.dailyPlan.morning.map(item => <li key={item}>• {item}</li>)}
          </ul>
        </div>

        <div className="glass-card p-5">
          <h4 className="font-semibold text-slate-800 dark:text-white mb-2">Afternoon Plan</h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {report.dailyPlan.afternoon.map(item => <li key={item}>• {item}</li>)}
          </ul>
        </div>

        <div className="glass-card p-5">
          <h4 className="font-semibold text-slate-800 dark:text-white mb-2">Evening Plan</h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {report.dailyPlan.evening.map(item => <li key={item}>• {item}</li>)}
          </ul>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid lg:grid-cols-2 gap-4"
      >
        <div className="glass-card p-5">
          <h3 className="font-bold text-slate-800 dark:text-white text-base mb-2">Natural Safe Remedies</h3>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {report.naturalRemedies.map(item => <li key={item}>• {item}</li>)}
          </ul>
        </div>

        <div className="glass-card p-5 border-2 border-red-200 dark:border-red-800 bg-red-50/60 dark:bg-red-900/20">
          <h3 className="font-bold text-red-700 dark:text-red-400 text-base mb-2 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            Crisis & Safety Guidance
          </h3>
          <ul className="space-y-2 text-sm text-red-700 dark:text-red-300">
            {report.safetyPlan.map(item => <li key={item}>• {item}</li>)}
          </ul>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass-card p-5"
      >
        <h3 className="font-bold text-slate-800 dark:text-white text-base mb-3 flex items-center gap-2">
          <MessageSquareText className="w-4 h-4 text-primary-500" />
          Ask the Assistant
        </h3>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            className="input-field flex-1"
            placeholder="Ask about stress, sleep, anxiety, routine, or safety guidance"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAsk()}
          />
          <button onClick={handleAsk} disabled={isAsking} className="btn-primary whitespace-nowrap min-w-[140px] flex items-center justify-center">
            {isAsking ? <span className="animate-pulse">Thinking...</span> : "Get Guidance"}
          </button>
        </div>

        {answer && (
          <div className="mt-3 p-3 rounded-xl border border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/20">
            <p className="text-sm text-primary-700 dark:text-primary-300">{answer}</p>
          </div>
        )}

        <div className="mt-4 space-y-1">
          {report.notes.map(note => (
            <p key={note} className="text-xs text-slate-500 dark:text-slate-400">{note}</p>
          ))}
        </div>
      </motion.section>
    </div>
  );
}