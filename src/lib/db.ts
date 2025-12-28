import { openDB, IDBPDatabase } from 'idb';
import { VocabularyWord, Settings } from '../types';

const DB_NAME = 'smart-vocab-db';
const DB_VERSION = 3;

export const STORES = {
  VOCABULARY: 'vocabulary',
  SETTINGS: 'settings',
};

let dbPromise: Promise<IDBPDatabase> | null = null;

export const getDB = () => {
  if (typeof window === 'undefined') return null;
  
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, newVersion, transaction) {
        const newFields = ['hiddenUntil', 'createdAt']
        const vocabStore = oldVersion < 1 ? db.createObjectStore(STORES.VOCABULARY, { keyPath: 'id' }) : transaction.objectStore(STORES.VOCABULARY)

        newFields.forEach((name) => {
          if (!vocabStore.indexNames.contains(name)) vocabStore.createIndex(name, name);
        })

        if (oldVersion < 1) db.createObjectStore(STORES.SETTINGS);
      },
    });
  }
  return dbPromise;
};

// Vocabulary Operations
export const saveWord = async (word: VocabularyWord) => {
  const db = await getDB();
  if (!db) return;
  return db.put(STORES.VOCABULARY, word);
};

export const getAllWords = async (): Promise<VocabularyWord[]> => {
  const db = await getDB();
  if (!db) return [];
  return db.getAll(STORES.VOCABULARY);
};

export const getWordsReadyForReview = async (): Promise<VocabularyWord[]> => {
  const db = await getDB();
  if (!db) return [];

  const now = Date.now();
  const tx = db.transaction(STORES.VOCABULARY, 'readonly');
  const store = tx.objectStore(STORES.VOCABULARY);
  const index = store.index('hiddenUntil');

  const scheduledReadyWords = await index.getAll(IDBKeyRange.upperBound(now));

  // 獲取所有從未測試過的單字 (hiddenUntil === null)
  const newWords: VocabularyWord[] = [];
  let cursor = await store.openCursor();

  while (cursor) {
    const word = cursor.value as VocabularyWord;
    if (word.hiddenUntil === null) {
      newWords.push(word);
    }
    cursor = await cursor.continue();
  }

  return [...scheduledReadyWords, ...newWords];
};

export const getTodayWords = async (): Promise<VocabularyWord[]> => {
  const db = await getDB();
  if (!db) return [];

  const now = Date.now();
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const tx = db.transaction(STORES.VOCABULARY, 'readonly');
  const store = tx.objectStore(STORES.VOCABULARY);
  const index = store.index('createdAt');

  // 獲取今天建立的所有單字
  return index.getAll(IDBKeyRange.bound(todayStart, now));
};

export const getWordById = async (id: string): Promise<VocabularyWord | undefined> => {
  const db = await getDB();
  if (!db) return undefined;
  return db.get(STORES.VOCABULARY, id);
};

export const deleteWord = async (id: string) => {
  const db = await getDB();
  if (!db) return;
  return db.delete(STORES.VOCABULARY, id);
};

// Settings Operations
const DEFAULT_SETTINGS: Settings = {
  includeRecentlyTested: false,
  shuffleQuestions: true,
  showExamplesInTest: true,
  srsIntervals: [1, 3, 7, 14],
  theme: 'light',
  fontSize: 'medium',
};

export const getSettings = async (): Promise<Settings> => {
  const db = await getDB();
  if (!db) return DEFAULT_SETTINGS;
  const settings = await db.get(STORES.SETTINGS, 'user-settings');
  return settings || DEFAULT_SETTINGS;
};

export const saveSettings = async (settings: Settings) => {
  const db = await getDB();
  if (!db) return;
  return db.put(STORES.SETTINGS, settings, 'user-settings');
};
