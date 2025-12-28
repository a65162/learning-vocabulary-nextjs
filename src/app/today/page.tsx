'use client';

import { useState, useEffect } from 'react';
import { VocabularyWord } from '@/types';
import { getTodayWords, getWordsReadyForReview } from '@/lib/db';
import { isReadyForReview } from '@/lib/srs';
import Link from 'next/link';
import { BookOpen, Play, Clock, CheckCircle2 } from 'lucide-react';

export default function TodayPage() {
  const [ReviewWords, setReviewWords] = useState<VocabularyWord[]>([]);
  const [todayWords, setTodayWords] = useState<VocabularyWord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const allWords = [...new Set([...ReviewWords, ...todayWords])]

  useEffect(() => {
    const loadWords = async () => {
      setTodayWords(await getTodayWords())
      setReviewWords(await getWordsReadyForReview());
      setIsLoading(false);
    };
    loadWords();
  }, []);

  if (isLoading) return <div className="p-8 text-center">Loading today&apos;s words...</div>;


  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Today&apos;s Learning</h1>
          <p className="text-gray-500">
            You have <span className="font-bold text-blue-600">{ReviewWords.length}</span> words to focus on today.
          </p>
        </div>
        <Link
          href="/test"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-200"
        >
          <Play size={20} fill="currentColor" />
          Start Random Test
        </Link>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex items-center gap-4">
          <div className="p-3 bg-blue-600 text-white rounded-xl">
            <Clock size={24} />
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-900">{ReviewWords.length}</div>
            <div className="text-blue-600 text-sm font-medium">Ready for Review</div>
          </div>
        </div>
        <div className="bg-green-50 p-6 rounded-2xl border border-green-100 flex items-center gap-4">
          <div className="p-3 bg-green-600 text-white rounded-xl">
            <BookOpen size={24} />
          </div>
          <div>
            <div className="text-2xl font-bold text-green-900">{todayWords.length}</div>
            <div className="text-green-600 text-sm font-medium">New Words Today</div>
          </div>
        </div>
      </div>

      {/* Word List */}
      {!allWords.length ? (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
          <div className="text-gray-400 mb-4">No words for today yet.</div>
          <Link href="/add" className="text-blue-600 font-bold hover:underline">
            + Add some new words to get started
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allWords.map((word) => (
            <div key={word.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{word.word}</h3>
                  <p className="text-sm text-gray-400">{word.phonetic}</p>
                </div>
                {word.testedCount > 0 ? (
                  <div className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-md">
                    <CheckCircle2 size={12} />
                    Level {word.testedCount}
                  </div>
                ) : (
                  <div className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                    New
                  </div>
                )}
              </div>
              <div className="space-y-2">
                {word.meanings.slice(0, 2).map((m, i) => (
                  <div key={i} className="text-sm text-gray-600 line-clamp-2">
                    <span className="italic text-blue-500 mr-2">{m.partOfSpeech}</span>
                    {m.definition}
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
                <span className="text-xs text-gray-400">
                  {isReadyForReview(word) ? 'Due for review' : 'Studied today'}
                </span>
                <Link href={`/vocabulary?search=${word.word}`} className="text-xs font-bold text-blue-600 hover:underline">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
