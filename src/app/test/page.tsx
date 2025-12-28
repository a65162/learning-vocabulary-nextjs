'use client';

import { useState, useEffect, useCallback } from 'react';
import { VocabularyWord, Settings } from '@/types';
import { getWordsReadyForReview, getSettings, saveWord, getAllWords } from '@/lib/db';
import { updateWordSRS } from '@/lib/srs';
import { CheckCircle2, XCircle, Volume2, ArrowRight, Trophy } from 'lucide-react';
import Link from 'next/link';

type TestState = 'idle' | 'testing' | 'feedback' | 'finished';

export default function TestPage() {
  const [pool, setPool] = useState<VocabularyWord[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [testState, setTestState] = useState<TestState>('idle');
  const [userInput, setUserInput] = useState('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const loadTestData = useCallback(async () => {
    const userSettings = await getSettings()
    const testPoolFromDB = userSettings.includeRecentlyTested ? await getAllWords() : await getWordsReadyForReview()
    setSettings(userSettings);

    let testPool = testPoolFromDB;

    if (userSettings.shuffleQuestions) testPool = [...testPool].sort(() => Math.random() - Math.random());

    setPool(testPool);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const init = async () => {
      await loadTestData();
    };

    init()
  }, [loadTestData]);

  const startTest = () => {
    if (pool.length === 0) return;
    setTestState('testing');
    setCurrentIndex(0);
    setScore({ correct: 0, total: 0 });
  };

  const currentWord = pool[currentIndex];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (testState !== 'testing' || !userInput.trim()) return;

    const correct = userInput.trim().toLowerCase() === currentWord.word.toLowerCase();
    setIsCorrect(correct);
    setTestState('feedback');
    
    if (correct) {
      setScore(s => ({ ...s, correct: s.correct + 1 }));
      // Update SRS in DB
      if (settings) {
        const updatedWord = updateWordSRS(currentWord, settings.srsIntervals);
        await saveWord(updatedWord);
      }
    }
    setScore(s => ({ ...s, total: s.total + 1 }));
  };

  const nextQuestion = () => {
    if (currentIndex < pool.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsCorrect(null);
      setTestState('testing');
    } else {
      setTestState('finished');
    }

    setUserInput('');
  };

  const playPronunciation = () => {
    if (!currentWord) return;
    const utterance = new SpeechSynthesisUtterance(currentWord.word);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  if (isLoading) return <div className="p-8 text-center">Loading test...</div>;

  if (testState === 'idle') {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <h1 className="text-4xl font-bold mb-4">Ready for a Test?</h1>
        <p className="text-gray-500 mb-8 text-lg">
          {pool.length > 0 
            ? `You have ${pool.length} words ready for review.` 
            : "No words ready for review right now. Add more words or come back later!"}
        </p>
        {pool.length > 0 ? (
          <button
            onClick={startTest}
            className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-4 rounded-2xl font-bold text-xl transition-all shadow-xl shadow-blue-200"
          >
            Start Test Now
          </button>
        ) : (
          <Link
            href="/add"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-12 py-4 rounded-2xl font-bold text-xl transition-all shadow-xl shadow-blue-200"
          >
            Add New Words
          </Link>
        )}
      </div>
    );
  }

  if (testState === 'finished') {
    const percentage = Math.round((score.correct / score.total) * 100);
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <div className="inline-flex p-6 bg-yellow-100 text-yellow-600 rounded-full mb-6">
          <Trophy size={64} />
        </div>
        <h1 className="text-4xl font-bold mb-2">Test Completed!</h1>
        <p className="text-gray-500 mb-8 text-lg">Great job on finishing your review session.</p>
        
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 mb-8 grid grid-cols-2 gap-8">
          <div>
            <div className="text-4xl font-bold text-blue-600">{score.correct}/{score.total}</div>
            <div className="text-gray-400 font-medium">Correct Answers</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-blue-600">{percentage}%</div>
            <div className="text-gray-400 font-medium">Accuracy</div>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Link href="/today" className="px-8 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-colors">
            Back to Today
          </Link>
          <button 
            onClick={() => {
              setTestState('idle');
              loadTestData();
            }}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors"
          >
            Test Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm font-bold text-gray-400 mb-2">
          <span>QUESTION {currentIndex + 1} OF {pool.length}</span>
          <span>{Math.round(((currentIndex) / pool.length) * 100)}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 transition-all duration-500" 
            style={{ width: `${((currentIndex + 1) / pool.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12">
        {/* Question Area */}
        <div className="mb-10">
          <h2 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-4">Definition</h2>
          <div className="space-y-4">
            {currentWord.meanings.map((m, i) => (
              <div key={i} className="text-xl md:text-2xl text-gray-800 leading-relaxed">
                <span className="italic text-blue-400 mr-3 text-lg">{m.partOfSpeech}</span>
                {m.definition}
              </div>
            ))}
          </div>
          
          {settings?.showExamplesInTest && currentWord.examples.length > 0 && (
            <div className="mt-6 p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-gray-500 italic">
                &ldquo;{currentWord.examples[0].replace(new RegExp(currentWord.word, 'gi'), '____')}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Input Area */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              type="text"
              autoFocus
              placeholder="Type the word here..."
              className={`w-full p-6 text-2xl font-bold text-center border-2 rounded-2xl outline-none transition-all ${
                testState === 'feedback'
                  ? isCorrect 
                    ? 'border-green-500 bg-green-50 text-green-700' 
                    : 'border-red-500 bg-red-50 text-red-700'
                  : 'border-gray-100 focus:border-blue-500 bg-gray-50'
              }`}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={testState === 'feedback'}
              autoComplete="off"
              autoCorrect="off"
              spellCheck="false"
            />
            {testState === 'feedback' && (
              <div className="absolute right-6 top-1/2 -translate-y-1/2">
                {isCorrect ? (
                  <CheckCircle2 className="text-green-500" size={32} />
                ) : (
                  <XCircle className="text-red-500" size={32} />
                )}
              </div>
            )}
          </div>

          {testState === 'feedback' && (
            <div className="animate-in zoom-in-95 duration-300">
              {!isCorrect && (
                <div className="text-center mb-6">
                  <div className="text-sm font-bold text-gray-400 uppercase mb-1">Correct Answer</div>
                  <div className="text-3xl font-bold text-gray-900">{currentWord.word}</div>
                </div>
              )}
              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={playPronunciation}
                  className="p-4 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-100 transition-colors"
                >
                  <Volume2 size={24} />
                </button>
                <button
                  type="button"
                  onClick={nextQuestion}
                  className="flex-1 bg-gray-900 hover:bg-black text-white p-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
                >
                  {currentIndex < pool.length - 1 ? 'Next Question' : 'Finish Test'}
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          )}

          {testState === 'testing' && (
            <button
              type="submit"
              disabled={!userInput.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-6 rounded-2xl font-bold text-xl transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
            >
              Check Answer
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
