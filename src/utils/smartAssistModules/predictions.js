import { getYesterdayEntry, getEntriesByDayOfWeek } from '../storage';

const SENTIMENT_DICTIONARY = {
  sad:     { mood: -1 },
  tired:   { energy: -2 },
  exhausted:{ energy: -3 },
  overwhelmed: { stress: +3, anxiety: +2 },
  stressed: { stress: +2 },
  angry:   { mood: -2, stress: +1 },
  frustrated: { stress: +1, anxiety: +1 },
  anxious: { anxiety: +2 },
  nervous: { anxiety: +1 },
  happy:   { mood: +2 },
  great:   { mood: +1, energy: +1 },
  calm:    { stress: -2, anxiety: -2 },
  relaxed: { stress: -2, anxiety: -2 },
  energized:{ energy: +2 },
};

export function analyzeSentiment(text) {
  const adjustments = { mood: 0, energy: 0, stress: 0, anxiety: 0 };
  const detected = [];
  
  if (!text) return { adjustments, detected };

  const words = text.toLowerCase().match(/\b\w+\b/g) || [];
  
  words.forEach(word => {
    if (SENTIMENT_DICTIONARY[word]) {
      detected.push(word);
      const impacts = SENTIMENT_DICTIONARY[word];
      Object.keys(impacts).forEach(metric => {
        adjustments[metric] += impacts[metric];
      });
    }
  });

  return { adjustments, detected: [...new Set(detected)] };
}

export function predictFromHistory(entries = []) {
  const yesterday = getYesterdayEntry(entries);
  const d = new Date();
  const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
  const dayHistory = getEntriesByDayOfWeek(entries, dayName);

  let predictedMood = 6;
  let predictedEnergy = 5;
  let reason = '';

  if (yesterday) {
    if (yesterday.sleep < 5 && yesterday.stress >= 7) {
      predictedEnergy = 3;
      predictedMood = 4;
      reason = "Low sleep and high stress yesterday might leave you drained today.";
    } else if (yesterday.sleep > 7 && yesterday.stress < 4) {
      predictedEnergy = 8;
      predictedMood = 7;
      reason = "Good sleep and low stress yesterday! You might feel great today.";
    }
  }

  if (dayHistory.length >= 3 && !reason) {
    const avgMood = dayHistory.reduce((s, e) => s + e.mood, 0) / dayHistory.length;
    if (avgMood < 4.5) {
      predictedMood = Math.round(avgMood);
      reason = `You historically tend to have a lower mood on ${dayName}s.`;
    } else if (avgMood > 7.5) {
      predictedMood = Math.round(avgMood);
      reason = `You historically tend to have a great mood on ${dayName}s!`;
    }
  }

  if (reason) {
    return { mood: predictedMood, energy: predictedEnergy, reason };
  }
  return null;
}

const EMOTION_KEYWORD_MAP = {
  happy: 'Joy',
  cheerful: 'Joy',
  delighted: 'Joy',
  trusting: 'Trust',
  safe: 'Trust',
  scared: 'Fear',
  terrified: 'Fear',
  surprised: 'Surprise',
  amazed: 'Surprise',
  sad: 'Sadness',
  down: 'Sadness',
  depressed: 'Sadness',
  disgusted: 'Disgust',
  yuck: 'Disgust',
  angry: 'Anger',
  mad: 'Anger',
  furious: 'Anger',
  excited: 'Anticipation',
  anxious: 'Anticipation',
  tired: 'Sadness',
  calm: 'Trust',
  nervous: 'Fear',
  frustrated: 'Anger',
};

export function detectEmotionFromJournal(text) {
  if (!text) return null;
  const words = text.toLowerCase().match(/\b\w+\b/g) || [];
  
  const counts = {};
  words.forEach(w => {
    if (EMOTION_KEYWORD_MAP[w]) {
      const e = EMOTION_KEYWORD_MAP[w];
      counts[e] = (counts[e] || 0) + 1;
    }
  });

  let topEmotion = null;
  let max = 0;
  Object.keys(counts).forEach(e => {
    if (counts[e] > max) {
      max = counts[e];
      topEmotion = e;
    }
  });

  return topEmotion;
}
