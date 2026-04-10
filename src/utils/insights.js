// Rule-based AI insight engine
// Analyzes entries and returns insight objects

/**
 * @param {Array} entries - array of wellness entry objects (last 30 days)
 * @returns {Array} insights - array of {id, type, title, message, severity}
 */
export function generateInsights(entries) {
  if (!entries || entries.length === 0) return [];

  const insights = [];
  const sorted = [...entries].sort((a, b) => new Date(a.date) - new Date(b.date));
  const recent = sorted.slice(-7); // last 7 entries
  const last3 = sorted.slice(-3);

  // ── Helper fns ──────────────────────────────────────────────
  const avg = (arr, key) => arr.reduce((s, e) => s + (Number(e[key]) || 0), 0) / arr.length;
  const allBelow = (arr, key, val) => arr.every(e => Number(e[key]) < val);
  const allAbove = (arr, key, val) => arr.every(e => Number(e[key]) > val);
  const countBelow = (arr, key, val) => arr.filter(e => Number(e[key]) < val).length;
  const countAbove = (arr, key, val) => arr.filter(e => Number(e[key]) > val).length;

  // ── CRISIS indicators ────────────────────────────────────────
  if (last3.length >= 3 && allBelow(last3, 'mood', 3)) {
    insights.push({
      id: 'crisis-mood',
      type: 'crisis',
      severity: 'critical',
      title: '⚠️ Difficult Days Detected',
      message: "You've had a difficult few days. Consider talking to someone you trust, or reaching out to a mental health resource.",
    });
  }

  if (last3.length >= 2 && countAbove(last3, 'anxiety', 8) >= 2) {
    insights.push({
      id: 'crisis-anxiety',
      type: 'crisis',
      severity: 'critical',
      title: '⚠️ Elevated Anxiety',
      message: 'Your anxiety has been very high lately. Try slow deep breathing: inhale 4 counts, hold 4, exhale 6. Consider speaking to a professional.',
    });
  }

  // ── SLEEP rules ──────────────────────────────────────────────
  const avgSleepRecent3 = last3.length >= 3 ? avg(last3, 'sleep') : null;
  if (avgSleepRecent3 !== null && avgSleepRecent3 < 6) {
    insights.push({
      id: 'low-sleep',
      type: 'warning',
      severity: 'medium',
      title: '😴 Low Sleep Impacting Mood',
      message: `You've averaged ${avgSleepRecent3.toFixed(1)} hrs of sleep over the last 3 days. Low sleep is strongly linked to mood dips and increased anxiety.`,
    });
  }

  // ── STRESS rules ─────────────────────────────────────────────
  if (last3.length >= 3 && allAbove(last3, 'stress', 7)) {
    insights.push({
      id: 'high-stress',
      type: 'warning',
      severity: 'medium',
      title: '🔥 High Stress Streak',
      message: 'Stress has been above 7 for the past 3 days. Chronic stress can affect sleep and focus. Consider scheduling short breaks or mindful pauses.',
    });
  }

  // ── CORRELATION: Sleep ↔ Mood ────────────────────────────────
  if (recent.length >= 4) {
    const correlation = computeCorrelation(recent, 'sleep', 'mood');
    if (correlation > 0.5) {
      insights.push({
        id: 'corr-sleep-mood',
        type: 'insight',
        severity: 'info',
        title: '📈 Sleep & Mood Connection',
        message: 'Your data shows that your mood tends to be higher on days when you sleep more. Prioritizing sleep may be your biggest lever for well-being.',
      });
    }
  }

  // ── CORRELATION: Stress ↔ Anxiety ───────────────────────────
  if (recent.length >= 4) {
    const correlation = computeCorrelation(recent, 'stress', 'anxiety');
    if (correlation > 0.5) {
      insights.push({
        id: 'corr-stress-anxiety',
        type: 'insight',
        severity: 'info',
        title: '🔗 Stress Fuels Anxiety',
        message: 'There\'s a strong link between your stress and anxiety levels. When stress rises, anxiety follows. Stress management techniques could help both.',
      });
    }
  }

  // ── POSITIVE TRENDS ──────────────────────────────────────────
  if (recent.length >= 4) {
    const moodTrend = computeTrend(recent, 'mood');
    if (moodTrend > 0.3) {
      insights.push({
        id: 'mood-improving',
        type: 'positive',
        severity: 'good',
        title: '🌟 Mood is Improving!',
        message: 'Your mood has been trending upward over the past week. Great job taking care of yourself!',
      });
    }
  }

  if (recent.length >= 4 && avg(recent, 'energy') >= 7) {
    insights.push({
      id: 'high-energy',
      type: 'positive',
      severity: 'good',
      title: '⚡ Great Energy Levels',
      message: `Your average energy this week is ${avg(recent, 'energy').toFixed(1)}/10. You're in a strong zone — use this momentum!`,
    });
  }

  // ── STREAK: Low anxiety ──────────────────────────────────────
  if (recent.length >= 3 && countBelow(recent.slice(-3), 'anxiety', 4) === 3) {
    insights.push({
      id: 'low-anxiety-streak',
      type: 'positive',
      severity: 'good',
      title: '😌 Calm Streak',
      message: 'Anxiety has been low for 3 days in a row. Whatever you\'re doing, keep it up!',
    });
  }

  // ── Not enough data ──────────────────────────────────────────
  if (entries.length < 3) {
    insights.push({
      id: 'need-more-data',
      type: 'info',
      severity: 'info',
      title: '📊 Building Your Profile',
      message: `Log ${3 - entries.length} more day${entries.length === 2 ? '' : 's'} to start receiving personalized AI insights.`,
    });
  }

  return insights;
}

// Pearson correlation coefficient between two numeric fields
function computeCorrelation(entries, keyX, keyY) {
  const n = entries.length;
  if (n < 2) return 0;

  const xs = entries.map(e => Number(e[keyX]) || 0);
  const ys = entries.map(e => Number(e[keyY]) || 0);

  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;

  const num = xs.reduce((sum, x, i) => sum + (x - meanX) * (ys[i] - meanY), 0);
  const denX = Math.sqrt(xs.reduce((sum, x) => sum + (x - meanX) ** 2, 0));
  const denY = Math.sqrt(ys.reduce((sum, y) => sum + (y - meanY) ** 2, 0));

  if (denX === 0 || denY === 0) return 0;
  return num / (denX * denY);
}

// Simple linear trend: positive = improving, negative = worsening
function computeTrend(entries, key) {
  const n = entries.length;
  if (n < 2) return 0;
  const vals = entries.map(e => Number(e[key]) || 0);
  const first = vals.slice(0, Math.floor(n / 2));
  const second = vals.slice(Math.floor(n / 2));
  const avgFirst = first.reduce((a, b) => a + b, 0) / first.length;
  const avgSecond = second.reduce((a, b) => a + b, 0) / second.length;
  return avgSecond - avgFirst;
}

// Generate CBT journaling prompts
export const CBT_PROMPTS = [
  {
    id: 'thought',
    label: 'Identifying the Thought',
    prompt: 'What thought or belief affected you most today?',
    placeholder: 'e.g. "I felt like I wasn\'t good enough because..."',
  },
  {
    id: 'evidence',
    label: 'Examining the Evidence',
    prompt: 'What evidence supports this thought? What evidence challenges it?',
    placeholder: 'e.g. "Evidence for: ... Evidence against: ..."',
  },
  {
    id: 'reframe',
    label: 'Reframing Positively',
    prompt: 'How could you reframe this thought in a more balanced, compassionate way?',
    placeholder: 'e.g. "A more helpful way to look at this is..."',
  },
];
