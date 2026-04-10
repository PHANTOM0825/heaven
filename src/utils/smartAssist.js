// Modular exports pattern to maintain existing API functionality
// Fallbacks to heuristic logic immediately, combined with async hooks in parent code where needed

export * from './smartAssistModules/heuristics';
export * from './smartAssistModules/validation';
export * from './smartAssistModules/predictions';

// HYBRID AI ABSTRACTION
// We also expose the new async AI services for deeper reports & insights
import { generateDailyInsight, analyzeJournal, detectEmotions, suggestActions, askHealthAssistant } from '../services/aiService';

export const AI = {
  generateDailyInsight,
  analyzeJournal,
  detectEmotions,
  suggestActions,
  askHealthAssistant
};
