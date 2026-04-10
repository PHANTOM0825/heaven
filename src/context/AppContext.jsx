import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchEntries, fetchJournals, saveEntryToCloud, saveJournalToCloud, getTodayEntry, getTodayJournal } from '../utils/storage';
import { generateInsights } from '../utils/insights';
import { useAuth } from './AuthContext';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user } = useAuth();
  
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('mwt_darkmode') === 'true');
  const [inputMode, setInputMode] = useState(() => localStorage.getItem('mwt_input_mode') || 'assisted');

  const [entries, setEntries] = useState([]);
  const [journals, setJournals] = useState([]);
  const [todayEntry, setTodayEntry] = useState(null);
  const [todayJournal, setTodayJournal] = useState(null);
  const [insights, setInsights] = useState([]);
  const [notification, setNotification] = useState(null);
  
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    let active = true;
    if (!user) {
      setEntries([]);
      setJournals([]);
      setTodayEntry(null);
      setTodayJournal(null);
      setIsLoadingData(false);
      return;
    }
    
    setIsLoadingData(true);
    Promise.all([fetchEntries(user.uid), fetchJournals(user.uid)]).then(([eData, jData]) => {
      if (active) {
        setEntries(eData);
        setJournals(jData);
        setTodayEntry(getTodayEntry(eData));
        setTodayJournal(getTodayJournal(jData));
        setIsLoadingData(false);
      }
    });

    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('mwt_darkmode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('mwt_input_mode', inputMode);
  }, [inputMode]);

  useEffect(() => {
    setInsights(generateInsights(entries));
  }, [entries]);

  const toggleDarkMode = useCallback(() => setDarkMode(d => !d), []);

  const refreshEntries = useCallback(async () => {
    if (!user) return;
    const all = await fetchEntries(user.uid);
    setEntries(all);
    setTodayEntry(getTodayEntry(all));
  }, [user]);

  const refreshJournals = useCallback(async () => {
    if (!user) return;
    const all = await fetchJournals(user.uid);
    setJournals(all);
    setTodayJournal(getTodayJournal(all));
  }, [user]);

  const saveEntry = useCallback(async (entryData) => {
    if (!user) return null;
    const saved = await saveEntryToCloud(user.uid, entryData);
    await refreshEntries();
    showNotification('✅ Check-in saved securely!', 'success');
    return saved;
  }, [user, refreshEntries]);

  const saveJournal = useCallback(async (journalData) => {
    if (!user) return null;
    const saved = await saveJournalToCloud(user.uid, journalData);
    await refreshJournals();
    showNotification('✅ Journal saved securely!', 'success');
    return saved;
  }, [user, refreshJournals]);

  const showNotification = useCallback((message, type = 'info') => {
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => setNotification(null), 3500);
  }, []);

  const hasCrisis = insights.some(i => i.severity === 'critical');

  return (
    <AppContext.Provider value={{
      darkMode, toggleDarkMode,
      inputMode, setInputMode,
      entries, journals,
      todayEntry, todayJournal,
      insights, hasCrisis,
      isLoadingData,
      saveEntry, saveJournal,
      refreshEntries, refreshJournals,
      notification, showNotification,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
