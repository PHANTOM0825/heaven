import { useState, useMemo, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, Calendar, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmptyState } from '../components/ui/UIComponents';

// Simple D3-free word cloud using CSS position approach
function WordCloud({ words }) {
  if (!words.length) return null;

  const maxCount = Math.max(...words.map(w => w.count));

  return (
    <div className="flex flex-wrap gap-2 justify-center items-center p-6 min-h-[200px]">
      {words.map(({ word, count }) => {
        const pct = count / maxCount;
        const size = 12 + pct * 24; // 12px to 36px
        const opacity = 0.5 + pct * 0.5;
        const colors = ['text-primary-600', 'text-calm-600', 'text-lavender-600', 'text-amber-600', 'text-rose-600', 'text-emerald-600'];
        const colorClass = colors[Math.floor(Math.random() * colors.length)];
        return (
          <span
            key={word}
            className={`font-semibold ${colorClass} dark:opacity-90 cursor-default select-none transition-all hover:scale-110`}
            style={{ fontSize: `${size}px`, opacity }}
            title={`"${word}" — ${count} time${count > 1 ? 's' : ''}`}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}

function getMonth(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function buildWordCloud(entries) {
  const STOP_WORDS = new Set([
    'i', 'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'for',
    'to', 'of', 'my', 'me', 'am', 'is', 'was', 'are', 'be', 'been', 'it',
    'its', 'this', 'that', 'so', 'as', 'by', 'with', 'from', 'have', 'had',
    'not', 'just', 'very', 'also', 'too', 'your', 'our', 'we', 'he', 'she',
    'they', 'their', 'our', 'his', 'her',
  ]);

  const counts = {};
  entries.forEach(e => {
    const text = (e.gratitude || '');
    text.toLowerCase()
      .replace(/[^a-z\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 2 && !STOP_WORDS.has(w))
      .forEach(w => { counts[w] = (counts[w] || 0) + 1; });
  });

  return Object.entries(counts)
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 60);
}

export default function GratitudeArchive() {
  const [search, setSearch] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const { entries } = useApp();

  const allEntries = entries.filter(e => e.gratitude);
  const allEntries2 = [...allEntries].sort((a, b) => new Date(b.date) - new Date(a.date));

  const months = useMemo(() => {
    const s = new Set(allEntries.map(e => getMonth(e.date)));
    return ['all', ...Array.from(s)];
  }, [allEntries.length]);

  const filtered = useMemo(() => {
    return allEntries2.filter(e => {
      const matchMonth = selectedMonth === 'all' || getMonth(e.date) === selectedMonth;
      const matchSearch = !search || e.gratitude.toLowerCase().includes(search.toLowerCase());
      return matchMonth && matchSearch;
    });
  }, [allEntries2, selectedMonth, search]);

  const cloudWords = useMemo(() => {
    const source = selectedMonth === 'all' ? allEntries : filtered;
    return buildWordCloud(source);
  }, [filtered, selectedMonth, allEntries.length]);

  if (allEntries.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your Gratitude Archive is empty"
        description="Fill in the Gratitude field during your daily check-in and your entries will appear here."
      />
    );
  }

  return (
    <div className="space-y-8">

      {/* Word Cloud Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-2 mb-2">
          <Heart className="w-5 h-5 text-rose-500" />
          <h3 className="font-bold text-slate-800 dark:text-white">Gratitude Word Cloud</h3>
          <span className="ml-auto text-xs text-slate-400">
            {selectedMonth === 'all' ? 'All time' : selectedMonth}
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          The most common words in your gratitude entries
        </p>
        <WordCloud words={cloudWords} />
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            className="input-field pl-10"
            placeholder="Search entries..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Month filter */}
        <select
          className="input-field sm:w-48"
          value={selectedMonth}
          onChange={e => setSelectedMonth(e.target.value)}
        >
          {months.map(m => (
            <option key={m} value={m}>{m === 'all' ? 'All months' : m}</option>
          ))}
        </select>
      </motion.div>

      {/* Entry list */}
      <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {filtered.length} entr{filtered.length !== 1 ? 'ies' : 'y'}
        </p>

        {filtered.length === 0 ? (
          <p className="text-center text-slate-400 py-8">No entries match your search.</p>
        ) : (
          filtered.map((entry, i) => (
            <motion.div
              key={entry.id || entry.date}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass-card p-5 flex items-start gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-md">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(entry.date + 'T12:00:00').toLocaleDateString('en-US', {
                      weekday: 'short', month: 'long', day: 'numeric', year: 'numeric'
                    })}
                  </p>
                  {entry.emotion && (
                    <span className="badge bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-400 flex-shrink-0">
                      {entry.emotion}
                    </span>
                  )}
                </div>
                <p className="text-slate-800 dark:text-white font-medium">{entry.gratitude}</p>
                {entry.highlight && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 flex items-start gap-1.5">
                    <span className="text-amber-500 flex-shrink-0">✨</span>
                    {entry.highlight}
                  </p>
                )}
              </div>
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
}
