import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, CheckCircle, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getYesterdayEntry } from '../utils/storage';
import { 
  MetricSlider, InputModeToggle, SleepCalculator, 
  QuickQuestions, AISuggestionBanner, ConsistencyWarning, Spinner 
} from '../components/ui/UIComponents';
import EmotionWheel from '../components/EmotionWheel/EmotionWheel';
import { 
  getSmartLabel, calculateSleepHours, generateQuickSuggestion, 
  checkConsistency, getSmartDefaults, predictFromHistory 
} from '../utils/smartAssist';

const stagger = { animate: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };

export default function DailyCheckin() {
  const { saveEntry, todayEntry, inputMode, setInputMode, entries, isLoadingData } = useApp();
  const safeEntries = Array.isArray(entries) ? entries : [];
  
  if (isLoadingData) {
    return (
      <div className="max-w-2xl mx-auto pb-12 flex items-center justify-center min-h-[320px]">
        <Spinner />
      </div>
    );
  }

  const [form, setForm] = useState(() => ({ ...getSmartDefaults(), ...(todayEntry || {}) }));
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // Sleep Calculator State
  const [bedTime, setBedTime] = useState('22:30');
  const [wakeTime, setWakeTime] = useState('06:30');

  // AI & Assist State
  const [showQuickQuestions, setShowQuickQuestions] = useState(() => !todayEntry && inputMode !== 'manual');
  const [aiPrediction, setAiPrediction] = useState(null);
  const [restoredFromYesterday, setRestoredFromYesterday] = useState(false);
  
  const isAssisted = inputMode !== 'manual';
  const isSmart = inputMode === 'smart';

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  // Initialize features based on mode
  useEffect(() => {
    if (todayEntry) {
      setForm({ ...getSmartDefaults(), ...todayEntry });
      setShowQuickQuestions(false);
      return;
    }

    if (isAssisted || isSmart) {
      const yesterday = getYesterdayEntry(safeEntries);
      if (yesterday && !restoredFromYesterday) {
        setForm({ ...yesterday, date: undefined, id: undefined, createdAt: undefined });
        setRestoredFromYesterday(true);
      }
    }
    
    if (isSmart) {
      const prediction = predictFromHistory(safeEntries);
      if (prediction) setAiPrediction(prediction);
    }
  }, [inputMode, todayEntry, isAssisted, isSmart, restoredFromYesterday, safeEntries]);

  // Sync Sleep Calculator to slider
  useEffect(() => {
    if (isAssisted || isSmart) {
      const hours = calculateSleepHours(bedTime, wakeTime);
      if (hours !== null) set('sleep', hours);
    }
  }, [bedTime, wakeTime, isAssisted, isSmart]);

  const handleQuickQuestionComplete = (answers) => {
    const suggested = generateQuickSuggestion(answers);
    setForm(f => ({ ...f, ...suggested }));
    setShowQuickQuestions(false);
  };

  const handleApplyPrediction = () => {
    if (aiPrediction) {
      setForm(f => ({ ...f, mood: aiPrediction.mood, energy: aiPrediction.energy }));
      setAiPrediction(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 400));
    await saveEntry(form);
    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const consistencyMsg = (isAssisted || isSmart) ? checkConsistency(form) : null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">

      {/* Header & Mode Toggle */}
      <motion.div variants={stagger} initial="initial" animate="animate">
        <motion.div variants={fadeUp} className="glass-card p-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-1">Daily Check-in</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <InputModeToggle mode={inputMode} setMode={setInputMode} />
        </motion.div>
        
        {todayEntry && (
          <motion.div variants={fadeUp} className="mt-3 flex items-center gap-2 text-emerald-600 dark:text-emerald-400 px-2">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm font-medium">You've already checked in today — updating your entry</span>
          </motion.div>
        )}
        {restoredFromYesterday && !todayEntry && (
          <motion.div variants={fadeUp} className="mt-3 flex items-center gap-2 text-primary-600 dark:text-primary-400 px-2">
            <RotateCcw className="w-4 h-4" />
            <span className="text-sm font-medium">Pre-filled with yesterday's values to save time. Same as yesterday?</span>
          </motion.div>
        )}
      </motion.div>

      {/* Level 3: AI Prediction Banner */}
      <AnimatePresence>
        {isSmart && aiPrediction && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <AISuggestionBanner 
              title="Pattern Detected"
              text={aiPrediction.reason}
              onApply={handleApplyPrediction}
              onDismiss={() => setAiPrediction(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Level 1: Quick Questions (Mini AI) */}
      <AnimatePresence>
        {showQuickQuestions && (isAssisted || isSmart) && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
            <QuickQuestions onComplete={handleQuickQuestionComplete} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Form */}
      <motion.section variants={stagger} initial="initial" animate="animate">
        <motion.div variants={fadeUp} className="glass-card p-6 space-y-8 relative">
          
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-white text-base flex items-center gap-2">
              <span className="w-2 h-6 rounded-full bg-gradient-to-b from-primary-500 to-calm-500 inline-block" />
              Wellness Metrics
            </h3>
          </div>

          <MetricSlider
            label="Mood"
            value={form.mood}
            onChange={v => set('mood', v)}
            smartLabel={isAssisted || isSmart ? getSmartLabel('mood', form.mood) : null}
            description="Overall emotional state today"
          />
          <MetricSlider
            label="Energy"
            value={form.energy}
            onChange={v => set('energy', v)}
            smartLabel={isAssisted || isSmart ? getSmartLabel('energy', form.energy) : null}
            description="Physical and mental energy levels"
          />

          {isAssisted || isSmart ? (
            <SleepCalculator 
              label="Sleep Activity"
              description="Calculated accurately without manual guessing"
              bedTime={bedTime} 
              wakeTime={wakeTime} 
              setBedTime={setBedTime} 
              setWakeTime={setWakeTime} 
              hours={form.sleep}
            />
          ) : (
            <MetricSlider
              label="Sleep"
              value={form.sleep}
              onChange={v => set('sleep', v)}
              min={0} max={12} step={0.5} unit="h"
              description="Hours of sleep last night"
            />
          )}

          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-8">
            <MetricSlider
              label="Stress"
              value={form.stress}
              onChange={v => set('stress', v)}
              smartLabel={isAssisted || isSmart ? getSmartLabel('stress', form.stress) : null}
              description="Stress level today (lower is better)"
            />
            <MetricSlider
              label="Anxiety"
              value={form.anxiety}
              onChange={v => set('anxiety', v)}
              smartLabel={isAssisted || isSmart ? getSmartLabel('anxiety', form.anxiety) : null}
              description="Anxiety or worry level (lower is better)"
            />
          </div>

          <ConsistencyWarning message={consistencyMsg} />

        </motion.div>
      </motion.section>

      {/* Text Inputs */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="glass-card p-6 space-y-5">
          <h3 className="font-bold text-slate-800 dark:text-white text-base flex items-center gap-2">
            <span className="w-2 h-6 rounded-full bg-gradient-to-b from-calm-500 to-lavender-500 inline-block" />
            Daily Reflections
          </h3>
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              🙏 Gratitude — What are you grateful for today?
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="I'm grateful for..."
              value={form.gratitude || ''}
              onChange={e => set('gratitude', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              ✨ Today's Highlight — Best moment of the day?
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="The best part of today was..."
              value={form.highlight || ''}
              onChange={e => set('highlight', e.target.value)}
            />
          </div>
        </div>
      </motion.section>

      {/* Emotion Wheel */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <div className="glass-card p-6">
          <h3 className="font-bold text-slate-800 dark:text-white text-base flex items-center gap-2 mb-6">
            <span className="w-2 h-6 rounded-full bg-gradient-to-b from-lavender-500 to-primary-500 inline-block" />
            Emotion Check-in
          </h3>
          <EmotionWheel
            selected={form.emotion}
            onSelect={e => set('emotion', e)}
            intensity={form.emotionIntensity || 3}
            onIntensityChange={v => set('emotionIntensity', v)}
          />
        </div>
      </motion.section>

      {/* Save Button */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`btn-primary w-full flex items-center justify-center gap-3 py-4 text-base ${saved ? 'from-emerald-500 to-emerald-600' : ''}`}
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : saved ? (
            <>
              <CheckCircle className="w-5 h-5" />
              Saved Successfully!
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Check-in
            </>
          )}
        </button>
      </motion.div>
    </div>
  );
}
