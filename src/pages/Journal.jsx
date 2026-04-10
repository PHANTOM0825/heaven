import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, ChevronDown, ChevronUp, BookOpen, Lightbulb, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CBT_PROMPTS } from '../utils/insights';
import { EmptyState, AISuggestionBanner } from '../components/ui/UIComponents';
import { AI } from '../utils/smartAssist';

const stagger = { animate: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

export default function Journal() {
  const { saveJournal, todayJournal, inputMode, journals } = useApp();
  const [form, setForm] = useState({
    thought:  todayJournal?.thought  || '',
    evidence: todayJournal?.evidence || '',
    reframe:  todayJournal?.reframe  || '',
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // AI Sentiment State
  const [sentiment, setSentiment] = useState({ detected: [], emotion: null });
  const [showAiBanner, setShowAiBanner] = useState(false);

  const past = journals
    .filter(j => j.date !== new Date().toISOString().split('T')[0])
    .sort((a, b) => new Date(b.date) - new Date(a.date));



  // Run sentiment analysis if in smart mode
  useEffect(() => {
    if (inputMode === 'smart' && form.thought.length > 10) {
      const timer = setTimeout(async () => {
        const fullText = form.thought + ' ' + form.evidence + ' ' + form.reframe;
        try {
          const analysis = await AI.analyzeJournal(fullText, past);
          
          if (analysis && (analysis.themes.length > 0 || analysis.primaryEmotion)) {
            setSentiment({ 
              detected: analysis.themes || [], 
              emotion: analysis.primaryEmotion,
              suggestion: analysis.suggestion
            });
            setShowAiBanner(true);
          } else {
            setShowAiBanner(false);
          }
        } catch (error) {
          console.error("Failed to analyze journal:", error);
        }
      }, 1000); // 1s debounce
      return () => clearTimeout(timer);
    }
  }, [form.thought, form.evidence, form.reframe, inputMode]);

  const handleSave = async () => {
    const filled = Object.values(form).some(v => v.trim().length > 0);
    if (!filled) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 400));
    await saveJournal(form);
    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const PROMPT_ICONS = ['💭', '🔍', '🌱'];
  const PROMPT_COLORS = [
    'border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10',
    'border-calm-200 dark:border-calm-800 bg-calm-50/50 dark:bg-calm-900/10',
    'border-lavender-200 dark:border-lavender-800 bg-lavender-50/50 dark:bg-lavender-900/10',
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">

      {/* CBT Info Banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-5 flex items-start gap-4"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-calm-500 flex items-center justify-center flex-shrink-0">
          <Lightbulb className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-slate-800 dark:text-white text-sm">CBT Guided Journaling</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Cognitive Behavioral Therapy journaling helps you identify and reframe negative thoughts.
            Answer each prompt honestly — there are no wrong answers.
          </p>
        </div>
      </motion.div>

      {/* AI Sentiment Banner */}
      {showAiBanner && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
          <AISuggestionBanner 
            title="AI Journal Reflection"
            text={`Themes: ${sentiment.detected?.join(', ')}. Insight: ${sentiment.suggestion} ${sentiment.emotion ? `(Tone: ${sentiment.emotion})` : ''}`}
            onApply={() => { setShowAiBanner(false); }}
            onDismiss={() => setShowAiBanner(false)}
          />
        </motion.div>
      )}

      {/* CBT Prompts */}
      <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-5">
        {CBT_PROMPTS.map((prompt, i) => (
          <motion.div key={prompt.id} variants={fadeUp} className={`glass-card border-l-4 ${PROMPT_COLORS[i]} p-6`}>
            <div className="flex items-start gap-3 mb-4">
              <span className="text-2xl">{PROMPT_ICONS[i]}</span>
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                  Step {i + 1} — {prompt.label}
                </p>
                <p className="font-semibold text-slate-800 dark:text-white mt-1">{prompt.prompt}</p>
              </div>
            </div>
            <textarea
              id={`journal-${prompt.id}`}
              className="textarea-field"
              placeholder={prompt.placeholder}
              value={form[prompt.id]}
              onChange={e => setForm(f => ({ ...f, [prompt.id]: e.target.value }))}
              rows={4}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Save */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <button
          id="journal-save-btn"
          onClick={handleSave}
          disabled={saving || !Object.values(form).some(v => v.trim())}
          className={`btn-primary w-full flex items-center justify-center gap-3 py-4 text-base ${saved ? 'from-emerald-500 to-emerald-600' : ''}`}
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : saved ? (
            <><CheckCircle className="w-5 h-5" /> Saved!</>
          ) : (
            <><Save className="w-5 h-5" /> Save Journal Entry</>
          )}
        </button>
      </motion.div>

      {/* Past Entries */}
      {past.length > 0 && (
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <button
            onClick={() => setShowHistory(h => !h)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors mb-3"
          >
            <BookOpen className="w-4 h-4" />
            Past Entries ({past.length})
            {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showHistory && (
            <div className="space-y-4 animate-fade-in">
              {past.map(entry => (
                <div key={entry.id} className="glass-card p-5 space-y-3">
                  <p className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wide">
                    {new Date(entry.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                  {entry.thought && (
                    <div>
                      <p className="text-xs text-slate-500 mb-1">💭 Thought</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{entry.thought}</p>
                    </div>
                  )}
                  {entry.evidence && (
                    <div>
                      <p className="text-xs text-slate-500 mb-1">🔍 Evidence</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{entry.evidence}</p>
                    </div>
                  )}
                  {entry.reframe && (
                    <div>
                      <p className="text-xs text-slate-500 mb-1">🌱 Reframe</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{entry.reframe}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.section>
      )}

      {/* Empty past state */}
      {past.length === 0 && !todayJournal && (
        <p className="text-center text-sm text-slate-400 pb-4">Your past journal entries will appear here.</p>
      )}
    </div>
  );
}
