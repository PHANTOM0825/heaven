/**
 * aiService.js
 * LLM API Integration Layer with Caching, Abort Timers, and Failsafes
 */

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const API_URL = 'https://api.openai.com/v1/chat/completions';

// In-memory caching dictionaries to prevent duplicate requests
const INSIGHT_CACHE = new Map();
const JOURNAL_CACHE = new Map();

/**
 * Generic Fetch Wrapper with 3-second Timeout
 */
async function fetchWithTimeout(messages, timeoutMs = 3000) {
  if (!API_KEY) throw new Error("Missing VITE_OPENAI_API_KEY");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages,
        temperature: 0.7,
        response_format: { type: "json_object" }
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') throw new Error("Request timed out");
    throw error;
  }
}

/**
 * Generates Daily Insights
 */
export async function generateDailyInsight(params) {
  const today = params?.today || params || {};
  const history = params?.history || [];
  const baseline = params?.baseline || { avgSleep: 7, avgMood: 5 };

  const moodScore = today?.mood || 5;
  const sleepHours = today?.sleep || 7;
  const stressScore = today?.stress || 5;
  const anxietyScore = today?.anxiety || 5;

  const bSleep = (baseline.avgSleep || 7).toFixed(1);
  const bMood = (baseline.avgMood || 5).toFixed(1);

  let histAvgMood = bMood;
  let histAvgSleep = bSleep;
  let stressTrend = "Stable";

  if (history.length > 0) {
    histAvgMood = (history.reduce((a, b) => a + (b.mood || 5), 0) / history.length).toFixed(1);
    histAvgSleep = (history.reduce((a, b) => a + (b.sleep || 7), 0) / history.length).toFixed(1);
    
    if (history.length >= 2) {
      // Newest entry is at the end theoretically. Let's compare last vs first.
      const recentStress = history[history.length - 1]?.stress || 5;
      const olderStress = history[0]?.stress || 5;
      stressTrend = recentStress > olderStress ? "Increasing" : recentStress < olderStress ? "Decreasing" : "Stable";
    }
  }

  const cacheKey = JSON.stringify({ moodScore, sleepHours, stressScore, anxietyScore, histAvgMood, bSleep, stressTrend });
  if (INSIGHT_CACHE.has(cacheKey)) {
    return INSIGHT_CACHE.get(cacheKey);
  }

  // --- FAILSAFE FALLBACK LOGIC ---
  const getHeuristicFallback = () => {
    let actionableSuggestion = "Stay hydrated and take small breaks.";
    if (stressScore > 7) actionableSuggestion = "Try a 5-minute breathing exercise this afternoon.";
    if (sleepHours < bSleep) actionableSuggestion = `Your sleep is below your usual average. Consider winding down earlier tonight.`;

    return {
      moodTrend: moodScore >= bMood ? "Positive trend detected above baseline." : "Mood is slightly below your normal.",
      sleepInsight: sleepHours < bSleep ? `Your sleep is below your usual ${bSleep}h average.` : "You're getting adequate rest.",
      stressObservation: stressScore > 6 ? "Stress levels appear elevated today." : "Stress seems well managed.",
      actionableSuggestion
    };
  };

  try {
    const systemPrompt = `You are a personalized mental wellness assistant. 
You are analyzing a SPECIFIC USER over time.
Use:
1. Today's data
2. Past 7 days trends
3. User baseline averages
Focus on:
- deviations from their normal
- patterns (not isolated values)
- gentle, human tone (not robotic)

Return JSON ONLY:
{ "moodTrend": "string", "sleepInsight": "string", "stressObservation": "string", "actionableSuggestion": "string" }`;

    const userPrompt = `Today's Data:
- Mood: ${moodScore}
- Sleep: ${sleepHours}
- Stress: ${stressScore}
- Anxiety: ${anxietyScore}

7-Day Trends:
- Avg Mood: ${histAvgMood}
- Avg Sleep: ${histAvgSleep}
- Stress Trend: ${stressTrend}

User Baseline:
- Typical Sleep: ${bSleep}
- Typical Mood: ${bMood}`;

    const parsedJson = await fetchWithTimeout([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ], 3000); // 3 sec timeout

    // Validate structure mildly before returning
    if (!parsedJson.moodTrend) throw new Error("Invalid structure");

    INSIGHT_CACHE.set(cacheKey, parsedJson);
    return parsedJson;

  } catch (error) {
    console.warn("AI Service - generateDailyInsight Failed, using heuristics:", error.message);
    return getHeuristicFallback();
  }
}

/**
 * Analyzes Journal Text
 */
export async function analyzeJournal(entryText, history = []) {
  if (!entryText?.trim()) {
    return { primaryEmotion: "Neutral", intensity: 5, themes: [], suggestion: "" };
  }

  const cacheKey = entryText;
  if (JOURNAL_CACHE.has(cacheKey)) {
    return JOURNAL_CACHE.get(cacheKey);
  }

  // --- FAILSAFE FALLBACK LOGIC ---
  const getHeuristicFallback = () => ({
    primaryEmotion: "Reflective",
    intensity: 6,
    themes: ["reflection"],
    suggestion: "Consider writing three specific things you achieved today."
  });

  try {
    const systemPrompt = "Analyze this journal entry for emotional tone and insights. Return JSON ONLY. Schema: { \"primaryEmotion\": string, \"intensity\": number, \"themes\": string[], \"suggestion\": string }";

    const parsedJson = await fetchWithTimeout([
      { role: "system", content: systemPrompt },
      { role: "user", content: entryText }
    ], 3000);

    // Validate
    if (!parsedJson.primaryEmotion) throw new Error("Invalid structure");

    JOURNAL_CACHE.set(cacheKey, parsedJson);
    return parsedJson;

  } catch (error) {
    console.warn("AI Service - analyzeJournal Failed, using heuristics:", error.message);
    return getHeuristicFallback();
  }
}

export async function detectEmotions(text) {
  return analyzeJournal(text, []);
}

export async function suggestActions(context) {
  return generateDailyInsight(context);
}

/**
 * Health Assistant Q&A
 */
export async function askHealthAssistant(question, reportContext) {
  if (!question) return "Please ask a specific wellness question so I can help.";

  // --- FAILSAFE FALLBACK LOGIC ---
  const getHeuristicFallback = () => {
    const q = question.toLowerCase();
    if (q.includes('sleep')) return reportContext?.summary?.avgSleep !== null ? `Your recent average sleep is ${reportContext.summary.avgSleep.toFixed(1)} hours. A consistent bedtime, reduced late screen use, and evening relaxation can improve this.` : 'I need more check-in data to estimate your sleep pattern.';
    if (q.includes('anxiety') || q.includes('stress')) return `Your recent stress/anxiety pattern suggests ${reportContext?.summary?.riskLevel || 'moderate'} risk. Start with breathwork twice daily, short movement breaks, and reduce caffeine when stress spikes.`;
    if (q.includes('plan') || q.includes('routine') || q.includes('daily')) return `Recommended today: morning breathing + sunlight, afternoon movement session, and evening wind-down with low screen light and gratitude journaling.`;
    if (q.includes('suicide') || q.includes('self-harm') || q.includes('hurt myself')) return 'If you feel at risk of harming yourself, seek immediate help now: contact local emergency services or a suicide hotline (988 in the U.S.), and stay with someone you trust.';
    return 'Based on your current data, focus on sleep consistency, stress reduction, and daily movement. Ask me about sleep, anxiety, or your daily plan for specific guidance. (AI Service Unavailable)';
  };

  try {
    const systemPrompt = `You are a compassionate, professional mental wellness assistant.
You have access to the user's current health report context. 
Answer the user's question concisely and empathetically based on their data. 
Do not provide medical diagnoses, but give actionable, safe lifestyle suggestions.
If the user mentions self-harm or suicide, provide standard crisis hotline advice and urge them to seek immediate professional or emergency help.

User Context:
- Avg Sleep: ${reportContext?.summary?.avgSleep}
- Avg Mood: ${reportContext?.summary?.avgMood}
- Avg Stress: ${reportContext?.summary?.avgStress}
- Avg Anxiety: ${reportContext?.summary?.avgAnxiety}
- Risk Level: ${reportContext?.summary?.riskLevel}

Questions should be answered in 1-3 short paragraphs.
Return JSON ONLY: { "answer": "string" }`;

    const parsedJson = await fetchWithTimeout([
      { role: "system", content: systemPrompt },
      { role: "user", content: question }
    ], 5000);

    if (!parsedJson.answer) throw new Error("Invalid structure");
    return parsedJson.answer;
  } catch (error) {
    console.warn("AI Service - askHealthAssistant Failed, using heuristics:", error.message);
    return getHeuristicFallback();
  }
}
