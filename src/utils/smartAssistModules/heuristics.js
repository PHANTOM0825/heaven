export const SMART_LABELS = {
  mood: [
    { max: 2,  text: 'Very Low 😞' },
    { max: 4,  text: 'Low 😕' },
    { max: 6,  text: 'Neutral 😐' },
    { max: 8,  text: 'Good 🙂' },
    { max: 10, text: 'Excellent 😄' },
  ],
  energy: [
    { max: 2,  text: 'Exhausted 😫' },
    { max: 4,  text: 'Low 🔋' },
    { max: 6,  text: 'Steady ⚖️' },
    { max: 8,  text: 'High ⚡' },
    { max: 10, text: 'Limitless 🚀' },
  ],
  stress: [
    { max: 2,  text: 'Relaxed 🧘‍♂️' },
    { max: 4,  text: 'Calm 🍃' },
    { max: 6,  text: 'Manageable ⚖️' },
    { max: 8,  text: 'High 😟' },
    { max: 10, text: 'Overwhelmed 🥵' },
  ],
  anxiety: [
    { max: 2,  text: 'Peaceful 🕊️' },
    { max: 4,  text: 'Slightly Edgey 🍂' },
    { max: 6,  text: 'Nervous 😬' },
    { max: 8,  text: 'Anxious 😰' },
    { max: 10, text: 'Panic 😱' },
  ],
};

export function getSmartLabel(metric, value) {
  const metricLabels = SMART_LABELS[metric];
  if (!metricLabels) return '';
  const match = metricLabels.find(l => value <= l.max);
  return match ? match.text : '';
}

export function calculateSleepHours(bedTime, wakeTime) {
  if (!bedTime || !wakeTime) return null;
  const [bH, bM] = bedTime.split(':').map(Number);
  const [wH, wM] = wakeTime.split(':').map(Number);

  let bedMinutes = bH * 60 + bM;
  let wakeMinutes = wH * 60 + wM;

  if (wakeMinutes <= bedMinutes) {
    wakeMinutes += 24 * 60;
  }

  return Number(((wakeMinutes - bedMinutes) / 60).toFixed(1));
}

export function generateQuickSuggestion(answers) {
  const { day, stressed, energy } = answers;
  let sMood = 5, sEnergy = 5, sStress = 5;

  if (day === 'Good') sMood = 8;
  if (day === 'Okay') sMood = 6;
  if (day === 'Bad') sMood = 3;

  if (stressed === 'Yes') { sStress = 8; sMood -= 1; }
  if (stressed === 'No') sStress = 3;

  if (energy === 'High') { sEnergy = 8; sMood += 1; }
  if (energy === 'Low') { sEnergy = 3; sMood -= 1; }

  const clamp = (v) => Math.max(1, Math.min(10, v));
  return {
    mood: clamp(sMood),
    energy: clamp(sEnergy),
    stress: clamp(sStress),
  };
}

export function getSmartDefaults(date = new Date()) {
  const hour = date.getHours();
  const common = {
    sleep: 7,
    gratitude: '',
    highlight: '',
    emotion: null,
    emotionIntensity: 3,
  };

  if (hour < 12) {
    return { mood: 6, energy: 6, stress: 3, anxiety: 3, ...common };
  }
  if (hour >= 18) {
    return { mood: 5, energy: 4, stress: 5, anxiety: 4, ...common };
  }
  return { mood: 6, energy: 5, stress: 4, anxiety: 4, ...common };
}
