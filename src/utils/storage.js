import { collection, doc, setDoc, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "./firebase";

// ── Wellness Entries ─────────────────────────────────────────────────────────

export async function fetchEntries(userId) {
  if (!userId) return [];
  try {
    const q = query(collection(db, "users", userId, "entries"), orderBy("date", "asc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data());
  } catch (error) {
    console.error("Error fetching entries:", error);
    return [];
  }
}

export async function saveEntryToCloud(userId, entry) {
  if (!userId) throw new Error("User required to save entry.");
  const today = new Date().toISOString().split('T')[0];
  const newEntry = {
    ...entry,
    date: today,
    id: entry.id || crypto.randomUUID(),
    createdAt: entry.createdAt || new Date().toISOString(),
  };

  await setDoc(doc(db, "users", userId, "entries", newEntry.date), newEntry);
  return newEntry;
}

export function getTodayEntry(entries = []) {
  const today = new Date().toISOString().split('T')[0];
  return entries.find(e => e.date === today) || null;
}

export function getYesterdayEntry(entries = []) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const dateStr = yesterday.toISOString().split('T')[0];
  return entries.find(e => e.date === dateStr) || null;
}

export function getLastNEntries(entries = [], n = 7) {
  return [...entries]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-n);
}

export function getEntriesByDayOfWeek(entries = [], dayName) {
  if (!Array.isArray(entries) || !dayName) return [];
  return entries.filter(e => {
    const d = new Date(e.date + 'T12:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'long' }) === dayName;
  });
}

// ── Journal Entries ──────────────────────────────────────────────────────────

export async function fetchJournals(userId) {
  if (!userId) return [];
  try {
    const q = query(collection(db, "users", userId, "journals"), orderBy("date", "asc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data());
  } catch (error) {
    console.error("Error fetching journals:", error);
    return [];
  }
}

export async function saveJournalToCloud(userId, journal) {
  if (!userId) throw new Error("User required to save journal.");
  const today = new Date().toISOString().split('T')[0];
  const newJournal = {
    ...journal,
    date: today,
    id: journal.id || crypto.randomUUID(),
    createdAt: journal.createdAt || new Date().toISOString(),
  };

  await setDoc(doc(db, "users", userId, "journals", newJournal.date), newJournal);
  return newJournal;
}

export function getTodayJournal(journals = []) {
  const today = new Date().toISOString().split('T')[0];
  return journals.find(j => j.date === today) || null;
}

// ── Export ───────────────────────────────────────────────────────────────────

export function exportAllData(entries, journals) {
  const blob = new Blob(
    [JSON.stringify({ entries, journals, exportedAt: new Date().toISOString() }, null, 2)],
    { type: 'application/json' }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `wellness_data_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
