export interface Meaning {
  partOfSpeech: string;
  definition: string;
}

export interface VocabularyWord {
  id: string;
  word: string;
  phonetic: string;
  meanings: Meaning[];
  collocations: string[];
  examples: string[];
  createdAt: number; // Timestamp
  lastTestedAt: number | null; // Timestamp
  testedCount: number;
  hiddenUntil: number | null; // Timestamp
  personalNote: string;
}

export interface Settings {
  includeRecentlyTested: boolean;
  shuffleQuestions: boolean;
  showExamplesInTest: boolean;
  srsIntervals: number[]; // e.g., [1, 3, 7, 14] days
  theme: 'light' | 'dark';
  fontSize: 'small' | 'medium' | 'large';
}

export interface DictionaryResponse {
  word: string;
  phonetic: string;
  meanings: Meaning[];
  collocations: string[];
  examples: string[];
}
