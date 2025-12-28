'use client';

import { useState } from 'react';
import { DictionaryResponse, VocabularyWord } from '@/types';
import { saveWord } from '@/lib/db';
import { Search, Plus, Volume2, Loader2, CheckCircle2 } from 'lucide-react';

export default function AddWordPage() {
  const [wordInput, setWordInput] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DictionaryResponse | null>(null);
  const [error, setError] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wordInput.trim()) return;

    setIsLoading(true);
    setError('');
    setResult(null);
    setIsSaved(false);

    try {
      const response = await fetch('/api/dictionary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: wordInput.trim() }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch word details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;

    const newWord: VocabularyWord = {
      id: crypto.randomUUID(),
      word: result.word,
      phonetic: result.phonetic,
      meanings: result.meanings,
      collocations: result.collocations,
      examples: result.examples,
      createdAt: Date.now(),
      lastTestedAt: null,
      testedCount: 0,
      hiddenUntil: null,
      personalNote: personalNote,
    };

    try {
      await saveWord(newWord);
      setIsSaved(true);
      setWordInput('');
      setPersonalNote('');
      setTimeout(() => {
        setIsSaved(false);
        setResult(null);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save word to database');
    }
  };

  const playPronunciation = () => {
    if (!result) return;
    const utterance = new SpeechSynthesisUtterance(result.word);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Add New Word</h1>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Enter an English word..."
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm"
              value={wordInput}
              onChange={(e) => {
                // Only allow English letters and hyphens, no spaces or other characters
                const filteredValue = e.target.value.replace(/[^a-zA-Z-]/g, '');
                setWordInput(filteredValue);
              }}
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !wordInput.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Search'}
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 mb-6 bg-red-50 text-red-600 rounded-xl border border-red-100">
          {error}
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-4xl font-bold text-gray-900 mb-2">{result.word}</h2>
                <div className="flex items-center gap-3 text-blue-600">
                  <span className="text-lg font-medium">{result.phonetic}</span>
                  <button
                    onClick={playPronunciation}
                    className="p-2 hover:bg-blue-50 rounded-full transition-colors"
                    title="Listen"
                  >
                    <Volume2 size={20} />
                  </button>
                </div>
              </div>
              <button
                onClick={handleSave}
                disabled={isSaved}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                  isSaved 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200'
                }`}
              >
                {isSaved ? (
                  <>
                    <CheckCircle2 size={20} />
                    Saved!
                  </>
                ) : (
                  <>
                    <Plus size={20} />
                    Add to Library
                  </>
                )}
              </button>
            </div>

            <div className="space-y-6">
              {/* Meanings */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Definitions</h3>
                <div className="space-y-3">
                  {result.meanings.map((m, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="italic text-blue-500 font-medium min-w-[60px]">{m.partOfSpeech}</span>
                      <p className="text-gray-700">{m.definition}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Collocations */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Common Collocations</h3>
                <div className="flex flex-wrap gap-2">
                  {result.collocations.map((c, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-sm">
                      {c}
                    </span>
                  ))}
                </div>
              </section>

              {/* Examples */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Example Sentences</h3>
                <ul className="space-y-2">
                  {result.examples.map((e, i) => (
                    <li key={i} className="text-gray-700 pl-4 border-l-2 border-gray-100">
                      {e}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Personal Note */}
              <section className="pt-6 border-t border-gray-50">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Personal Note (Optional)</h3>
                <textarea
                  className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px] text-gray-700"
                  placeholder="Add your own notes, mnemonics, or context..."
                  value={personalNote}
                  onChange={(e) => setPersonalNote(e.target.value)}
                />
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
