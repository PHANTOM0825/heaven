import { useEffect, useState } from 'react';
import { Sparkles, Brain, Moon, Flame } from 'lucide-react';
import { generateDailyInsight } from '../services/aiService';
import { useApp } from '../context/AppContext';

export default function AIInsightCard({ userData }) {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const { entries } = useApp();

  useEffect(() => {
    let active = true;
    const fetchInsight = async () => {
      setLoading(true);
      
      const history = entries ? entries.slice(-7) : [];
      let avgSleep = 7, avgMood = 5;
      if (entries && entries.length > 0) {
        avgSleep = entries.reduce((s, e) => s + (e.sleep||7), 0) / entries.length;
        avgMood = entries.reduce((s, e) => s + (e.mood||5), 0) / entries.length;
      }

      // Calls the new Personalized AI Service Layer
      const data = await generateDailyInsight({
        today: userData || {},
        history,
        baseline: { avgSleep, avgMood }
      });
      if (active) {
        setInsight(data);
        setLoading(false);
      }
    };
    fetchInsight();
    return () => { active = false; };
  }, [userData]);

  if (loading) {
    return (
      <div className="glass-card p-5 animate-pulse bg-slate-50 dark:bg-slate-800/50">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
        </div>
        <div className="space-y-3">
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-full mt-4"></div>
        </div>
      </div>
    );
  }

  if (!insight) return null;

  return (
    <div className="glass-card p-5 bg-gradient-to-br from-primary-50 to-lavender-50 dark:from-primary-900/20 dark:to-lavender-900/20 border border-primary-100 dark:border-primary-800/30">
      <h3 className="text-sm font-bold text-primary-800 dark:text-primary-300 flex items-center gap-2 mb-4">
        <Brain className="w-5 h-5" />
        Daily AI Strategy
      </h3>
      
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <Sparkles className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-slate-800 dark:text-white">Mood Trend:</span> {insight.moodTrend}
          </p>
        </div>
        <div className="flex items-start gap-3">
          <Moon className="w-4 h-4 text-calm-500 mt-0.5 shrink-0" />
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-slate-800 dark:text-white">Sleep Analysis:</span> {insight.sleepInsight}
          </p>
        </div>
        <div className="flex items-start gap-3">
          <Flame className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-slate-800 dark:text-white">Stress Observation:</span> {insight.stressObservation}
          </p>
        </div>
        
        <div className="mt-4 p-3 bg-white/60 dark:bg-slate-900/40 rounded-xl border border-primary-200/50 dark:border-primary-700/50">
          <p className="text-sm font-medium text-primary-900 dark:text-primary-200 flex items-start gap-2">
            <span>💡</span> 
            <span>{insight.actionableSuggestion}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
