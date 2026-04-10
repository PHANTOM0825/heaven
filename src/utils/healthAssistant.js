const KEYWORD_GROUPS = {
  anxiety: ['anxious', 'anxiety', 'panic', 'nervous', 'restless', 'worry', 'overthink'],
  stress: ['stress', 'stressed', 'overwhelmed', 'pressure', 'burnout', 'deadline'],
  sleep: ['sleep', 'insomnia', 'awake', 'nightmare', 'tired', 'exhausted', 'fatigue'],
  mood: ['sad', 'down', 'hopeless', 'low', 'empty', 'lonely', 'guilty'],
  selfHarm: ['suicide', 'self-harm', 'kill myself', 'end my life', 'die', 'worthless'],
};

function average(items, key) {
  if (!items.length) return null;
  return items.reduce((sum, item) => sum + (Number(item[key]) || 0), 0) / items.length;
}

function trend(items, key) {
  if (items.length < 4) return 0;
  const mid = Math.floor(items.length / 2);
  const first = items.slice(0, mid);
  const second = items.slice(mid);
  return average(second, key) - average(first, key);
}

function collectJournalSignals(journals = []) {
  const text = journals
    .slice(-10)
    .map(j => `${j?.title || ''} ${j?.text || ''} ${j?.content || ''}`.toLowerCase())
    .join(' ');

  const score = {
    anxiety: 0,
    stress: 0,
    sleep: 0,
    mood: 0,
    selfHarm: 0,
  };

  Object.entries(KEYWORD_GROUPS).forEach(([group, words]) => {
    words.forEach(word => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'g');
      const matches = text.match(regex);
      if (matches) score[group] += matches.length;
    });
  });

  return score;
}

function buildRiskFlags(metrics, journalSignals, healthInput) {
  const flags = [];

  if (metrics.avgSleep !== null && metrics.avgSleep < 5.5) {
    flags.push('Very low average sleep over recent days');
  }
  if (metrics.avgStress !== null && metrics.avgStress >= 7) {
    flags.push('Persistently high stress levels');
  }
  if (metrics.avgAnxiety !== null && metrics.avgAnxiety >= 7) {
    flags.push('Persistently high anxiety levels');
  }
  if (metrics.avgMood !== null && metrics.avgMood <= 3.5) {
    flags.push('Low mood pattern in recent entries');
  }
  if (metrics.moodTrend < -1) {
    flags.push('Mood trend has declined in the recent period');
  }

  if (journalSignals.selfHarm > 0) {
    flags.push('Journal language includes self-harm related terms');
  }

  if (healthInput?.selfHarmThoughts === 'yes') {
    flags.push('User reported self-harm or suicidal thoughts');
  }

  if (healthInput?.sleepIssue === 'yes') {
    flags.push('User reported significant sleep disturbance');
  }

  return flags;
}

function estimatePossibleConditions(metrics, journalSignals, healthInput) {
  const possible = [];

  if (
    (metrics.avgAnxiety !== null && metrics.avgAnxiety >= 7) ||
    journalSignals.anxiety >= 3 ||
    healthInput?.panicSymptoms === 'yes'
  ) {
    possible.push({
      name: 'High anxiety pattern',
      why: 'Recent data suggests elevated anxiety signals.',
    });
  }

  if (
    (metrics.avgStress !== null && metrics.avgStress >= 7) ||
    journalSignals.stress >= 3 ||
    healthInput?.workStress === 'high'
  ) {
    possible.push({
      name: 'Stress overload risk',
      why: 'Stress markers are high and may affect mood, focus, and sleep.',
    });
  }

  if (
    (metrics.avgSleep !== null && metrics.avgSleep < 6) ||
    journalSignals.sleep >= 2 ||
    healthInput?.sleepIssue === 'yes'
  ) {
    possible.push({
      name: 'Sleep debt and recovery risk',
      why: 'Sleep pattern may be contributing to emotional instability and fatigue.',
    });
  }

  if (
    (metrics.avgMood !== null && metrics.avgMood <= 4) ||
    journalSignals.mood >= 3
  ) {
    possible.push({
      name: 'Low mood trend',
      why: 'Mood and journal indicators suggest an emotional strain period.',
    });
  }

  return possible;
}

function buildDailyPlan(metrics, healthInput) {
  const activity = healthInput?.activityLevel || 'low';
  const sleepMinutes = metrics.avgSleep !== null && metrics.avgSleep < 6 ? 20 : 10;

  const movementByLevel = {
    low: '15-minute beginner walk + 10-minute light stretching',
    moderate: '25-minute brisk walk or easy cycling + 10-minute mobility',
    high: '35-minute mixed cardio and bodyweight session',
  };

  return {
    morning: [
      'Wake up at a consistent time and get 5-10 minutes of sunlight exposure.',
      `Practice box breathing for ${sleepMinutes} minutes to reduce morning anxiety spikes.`,
      'Eat a protein-rich breakfast and hydrate with 1-2 glasses of water.',
    ],
    afternoon: [
      movementByLevel[activity],
      'Use a 50/10 focus cycle (50 minutes work, 10 minutes reset).',
      'Have a balanced lunch and limit excessive caffeine after 2 PM.',
    ],
    evening: [
      'Do 15 minutes of gentle yoga or stretching before dinner.',
      'Keep screen-light low 60 minutes before sleep and avoid doom scrolling.',
      'Write one gratitude line and one win from the day to close with positive focus.',
    ],
  };
}

function buildNaturalRemedies() {
  return [
    'Warm chamomile or tulsi tea in the evening to support relaxation.',
    'Short sunlight exposure in the morning for circadian rhythm regulation.',
    'Magnesium-rich foods (pumpkin seeds, spinach, almonds) for nervous system support.',
    'Aromatherapy (lavender) during a 10-minute breathing practice.',
    'Gentle nasal breathing during walks to lower stress reactivity.',
  ];
}

function buildSafetyPlan(riskFlags, healthInput) {
  const highRisk =
    riskFlags.some(flag => flag.toLowerCase().includes('self-harm')) ||
    healthInput?.selfHarmThoughts === 'yes';

  if (!highRisk) {
    return [
      'If distress rises suddenly, pause and do 4-4-6 breathing for 2-3 minutes.',
      'Contact one trusted person when feeling overwhelmed.',
      'Book a professional counseling check-in if low mood persists for more than 2 weeks.',
    ];
  }

  return [
    'You are not alone. Reach immediate in-person support from someone you trust right now.',
    'If you may act on self-harm thoughts, call local emergency services immediately.',
    'Contact a suicide crisis hotline in your country now (for example, 988 in the U.S.).',
    'Move away from items you could use to hurt yourself and stay with another person.',
  ];
}

function computeRiskLevel(riskFlags) {
  const hasSelfHarm = riskFlags.some(flag => flag.toLowerCase().includes('self-harm'));
  if (hasSelfHarm) return 'critical';
  if (riskFlags.length >= 4) return 'high';
  if (riskFlags.length >= 2) return 'moderate';
  return 'low';
}

export function generateHealthAssistantReport(entries = [], journals = [], healthInput = {}) {
  const sortedEntries = [...entries].sort((a, b) => new Date(a.date) - new Date(b.date));
  const recent = sortedEntries.slice(-14);
  const journalSignals = collectJournalSignals(journals);

  const metrics = {
    avgMood: average(recent, 'mood'),
    avgEnergy: average(recent, 'energy'),
    avgStress: average(recent, 'stress'),
    avgAnxiety: average(recent, 'anxiety'),
    avgSleep: average(recent, 'sleep'),
    moodTrend: trend(recent, 'mood'),
    stressTrend: trend(recent, 'stress'),
  };

  const riskFlags = buildRiskFlags(metrics, journalSignals, healthInput);
  const riskLevel = computeRiskLevel(riskFlags);
  const possibleConditions = estimatePossibleConditions(metrics, journalSignals, healthInput);

  const summary = {
    totalEntries: entries.length,
    totalJournals: journals.length,
    avgMood: metrics.avgMood,
    avgEnergy: metrics.avgEnergy,
    avgStress: metrics.avgStress,
    avgAnxiety: metrics.avgAnxiety,
    avgSleep: metrics.avgSleep,
    riskLevel,
  };

  return {
    summary,
    riskFlags,
    possibleConditions,
    dailyPlan: buildDailyPlan(metrics, healthInput),
    naturalRemedies: buildNaturalRemedies(),
    safetyPlan: buildSafetyPlan(riskFlags, healthInput),
    notes: [
      'This is a supportive wellness assistant, not a medical diagnosis.',
      'For persistent symptoms, consult a licensed mental health professional or physician.',
    ],
  };
}

export function answerHealthQuestion(question = '', report) {
  if (!question || !report) return 'Please ask a specific wellness question so I can help.';

  const q = question.toLowerCase();

  if (q.includes('sleep')) {
    return report.summary.avgSleep !== null
      ? `Your recent average sleep is ${report.summary.avgSleep.toFixed(1)} hours. A consistent bedtime, reduced late screen use, and evening relaxation can improve this.`
      : 'I need more check-in data to estimate your sleep pattern.';
  }

  if (q.includes('anxiety') || q.includes('stress')) {
    return `Your recent stress/anxiety pattern suggests ${report.summary.riskLevel} risk. Start with breathwork twice daily, short movement breaks, and reduce caffeine when stress spikes.`;
  }

  if (q.includes('plan') || q.includes('routine') || q.includes('daily')) {
    return `Recommended today: morning breathing + sunlight, afternoon movement session, and evening wind-down with low screen light and gratitude journaling.`;
  }

  if (q.includes('suicide') || q.includes('self-harm') || q.includes('hurt myself')) {
    return 'If you feel at risk of harming yourself, seek immediate help now: contact local emergency services or a suicide hotline (988 in the U.S.), and stay with someone you trust.';
  }

  return 'Based on your current data, focus on sleep consistency, stress reduction, and daily movement. Ask me about sleep, anxiety, or your daily plan for specific guidance.';
}