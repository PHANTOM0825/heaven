import { useState } from 'react';

// Metric slider with label, value display, and color gradient feedback
export function MetricSlider({ label, value, onChange, min = 1, max = 10, step = 1, unit = '', description = '', smartLabel = null, highlight = false }) {
  const safeValue = Number.isFinite(Number(value)) ? Number(value) : min;
  const pct = ((safeValue - min) / (max - min)) * 100;

  // Color: low=amber, mid=indigo, high=emerald
  const getColor = () => {
    if (label === 'Stress' || label === 'Anxiety') {
      if (pct > 70) return 'text-red-500';
      if (pct > 40) return 'text-amber-500';
      return 'text-emerald-500';
    }
    if (pct < 30) return 'text-red-500';
    if (pct < 50) return 'text-amber-500';
    return 'text-emerald-500';
  };

  return (
    <div className={`space-y-2 p-3 rounded-xl transition-colors ${highlight ? 'bg-primary-50 dark:bg-primary-900/20 outline outline-1 outline-primary-200 dark:outline-primary-800' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold text-slate-700 dark:text-slate-200 text-sm flex items-center gap-2">
            {label}
            {smartLabel && (
              <span className="badge bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-normal">
                {smartLabel}
              </span>
            )}
          </p>
          {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
        </div>
        <span className={`text-2xl font-bold tabular-nums ${getColor()}`}>
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-slate-400">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

// Score badge
export function ScoreBadge({ value, max = 10, size = 'md' }) {
  const pct = (value / max) * 100;
  const color = pct >= 70 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
    : pct >= 40 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400'
    : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400';

  return (
    <span className={`badge ${color} ${size === 'lg' ? 'text-base px-4 py-1.5' : ''}`}>
      {value}/{max}
    </span>
  );
}

// Stat card for dashboard overview
export function StatCard({ label, value, unit = '', icon: Icon, color = 'primary', trend }) {
  const colorMap = {
    primary: 'from-primary-500 to-primary-600',
    calm:    'from-calm-500 to-calm-600',
    lavender:'from-lavender-500 to-lavender-600',
    amber:   'from-amber-400 to-amber-500',
    rose:    'from-rose-500 to-rose-600',
    emerald: 'from-emerald-400 to-emerald-500',
  };

  return (
    <div className="glass-card p-5 flex items-center gap-4 hover:shadow-xl transition-shadow duration-300">
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colorMap[color]} flex items-center justify-center flex-shrink-0 shadow-md`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-slate-800 dark:text-white tabular-nums">
          {value ?? '–'}{unit}
        </p>
        {trend && <p className="text-xs text-slate-400 mt-0.5">{trend}</p>}
      </div>
    </div>
  );
}

// Insight card
export function InsightCard({ insight }) {
  const styles = {
    crisis:   'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20',
    warning:  'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20',
    positive: 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/20',
    insight:  'border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/20',
    info:     'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40',
  };

  const titleColors = {
    crisis:   'text-red-700 dark:text-red-400',
    warning:  'text-amber-700 dark:text-amber-400',
    positive: 'text-emerald-700 dark:text-emerald-400',
    insight:  'text-primary-700 dark:text-primary-400',
    info:     'text-slate-600 dark:text-slate-300',
  };

  return (
    <div className={`p-4 rounded-xl border ${styles[insight.type] || styles.info} transition-all`}>
      <p className={`font-semibold text-sm mb-1 ${titleColors[insight.type] || titleColors.info}`}>
        {insight.title}
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
        {insight.message}
      </p>
    </div>
  );
}

// Empty state
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-slate-400" />
      </div>
      <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// Section header
export function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-bold text-slate-800 dark:text-white">{title}</h2>
      {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
    </div>
  );
}

// Loading spinner
export function Spinner() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ── Smart Feature Components ─────────────────────────────────────────────────

export function InputModeToggle({ mode, setMode }) {
  return (
    <div className="flex bg-slate-100 dark:bg-slate-800/50 p-1 rounded-xl">
      {['manual', 'assisted', 'smart'].map(m => (
        <button
          key={m}
          onClick={() => setMode(m)}
          className={`flex-1 text-xs font-semibold py-2 px-3 rounded-lg transition-all capitalize
            ${mode === m 
              ? 'bg-white dark:bg-slate-700 shadow text-primary-600 dark:text-primary-400' 
              : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          {m === 'smart' ? 'Smart Auto' : m === 'assisted' ? 'Assisted AI' : 'Manual'}
        </button>
      ))}
    </div>
  );
}

export function SleepCalculator({ bedTime, wakeTime, setBedTime, setWakeTime, hours, label, description }) {
  return (
    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-semibold text-slate-700 dark:text-slate-200 text-sm flex items-center gap-2">
            {label}
            <span className="badge bg-calm-100 text-calm-700 dark:bg-calm-900/40 dark:text-calm-400">Auto</span>
          </p>
          <p className="text-xs text-slate-400 mt-0.5">{description}</p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold tabular-nums text-calm-500">{hours !== null ? hours : '–'}</span>
          <span className="text-slate-400 font-semibold ml-1">h</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Bedtime</label>
          <input type="time" value={bedTime} onChange={e => setBedTime(e.target.value)} className="input-field py-2 px-3 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Wake Time</label>
          <input type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)} className="input-field py-2 px-3 text-sm" />
        </div>
      </div>
    </div>
  );
}

export function QuickQuestions({ onComplete }) {
  const [answers, setAnswers] = useState({ day: null, stressed: null, energy: null });
  const [step, setStep] = useState(0);

  const handleAnswer = (key, val) => {
    const newAnswers = { ...answers, [key]: val };
    setAnswers(newAnswers);
    if (step < 2) {
      setStep(step + 1);
    } else {
      onComplete(newAnswers);
    }
  };

  const steps = [
    { key: 'day', q: "How was your day?", opts: ['Good', 'Okay', 'Bad'], emojis: ['😄', '😐', '😞'] },
    { key: 'stressed', q: "Did you feel stressed?", opts: ['Yes', 'No'], emojis: ['😟', '😌'] },
    { key: 'energy', q: "Energy level?", opts: ['High', 'Medium', 'Low'], emojis: ['⚡', '⚖️', '🔋'] }
  ];

  if (step > 2) return null;

  const current = steps[step];

  return (
    <div className="glass-card p-5 border border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/20">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs font-bold">{step + 1}/3</span>
        <p className="font-semibold text-slate-700 dark:text-slate-200">{current.q}</p>
      </div>
      <div className="flex gap-2">
        {current.opts.map((opt, i) => (
          <button
            key={opt}
            onClick={() => handleAnswer(current.key, opt)}
            className="flex-1 py-2 px-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700 text-sm font-medium transition-colors flex flex-col items-center gap-1 bg-white/50 dark:bg-slate-800/50"
          >
            <span className="text-lg">{current.emojis[i]}</span>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AISuggestionBanner({ title, text, onApply, onDismiss }) {
  return (
    <div className="p-4 rounded-xl border border-primary-300 dark:border-primary-700 bg-gradient-to-r from-primary-50 to-calm-50 dark:from-primary-900/30 dark:to-calm-900/30">
      <div className="flex items-start gap-3">
        <span className="text-xl mt-0.5">✨</span>
        <div className="flex-1">
          <p className="font-semibold text-primary-800 dark:text-primary-300 text-sm">{title}</p>
          <p className="text-primary-600 dark:text-primary-400 text-sm mt-1 mb-3">{text}</p>
          <div className="flex gap-2">
            <button onClick={onApply} className="text-xs font-bold bg-primary-600 text-white px-3 py-1.5 rounded-lg shadow-sm hover:bg-primary-700">Apply Suggestion</button>
            <button onClick={onDismiss} className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 px-3 py-1.5">Dismiss</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConsistencyWarning({ message }) {
  if (!message) return null;
  return (
    <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm flex gap-2 items-start mt-4 animate-fade-in">
      <span>⚠️</span> <p>{message}</p>
    </div>
  );
}
