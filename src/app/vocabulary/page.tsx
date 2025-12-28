'use client';

import { useState, useEffect, useMemo, Fragment } from 'react';
import { VocabularyWord } from '@/types';
import { getAllWords, deleteWord, saveWord } from '@/lib/db';
import { Search, Trash2, ChevronDown, Edit2, X, Check, Plus, Trash, Volume2 } from 'lucide-react';

export default function VocabularyPage() {
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'alphabetical'>('newest');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<VocabularyWord | null>(null);

  useEffect(() => {
    const loadWords = async () => {
      const allWords = await getAllWords();
      setWords(allWords);
      setIsLoading(false);
    };
    loadWords();
  }, []);

  const filteredWords = useMemo(() => {
    const result = words.filter(w => 
      w.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.meanings.some(m => m.definition.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    if (sortBy === 'newest') {
      result.sort((a, b) => b.createdAt - a.createdAt);
    } else if (sortBy === 'oldest') {
      result.sort((a, b) => a.createdAt - b.createdAt);
    } else if (sortBy === 'alphabetical') {
      result.sort((a, b) => a.word.localeCompare(b.word));
    }

    return result;
  }, [words, searchQuery, sortBy]);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this word?')) {
      await deleteWord(id);
      setWords(words.filter(w => w.id !== id));
      if (expandedId === id) setExpandedId(null);
    }
  };

  const handleEdit = (word: VocabularyWord) => {
    setEditingId(word.id);
    setEditForm({ ...word });
    setExpandedId(word.id);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm(null);
  };

  const handleSaveEdit = async () => {
    if (!editForm) return;
    await saveWord(editForm);
    setWords(words.map(w => w.id === editForm.id ? editForm : w));
    setEditingId(null);
    setEditForm(null);
  };

  const toggleExpand = (id: string) => {
    if (editingId) return; // Don't toggle if editing
    setExpandedId(expandedId === id ? null : id);
  };

  const playAudio = (word: string) => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  if (isLoading) return <div className="p-8 text-center">Loading library...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">Vocabulary Library</h1>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search words or definitions..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
            <select
              className="appearance-none pl-4 pr-10 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-medium text-gray-700"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'alphabetical')}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="alphabetical">A-Z</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      {filteredWords.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
          <p className="text-gray-400">No words found matching your criteria.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Word</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Definition</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Added</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredWords.map((word) => {
                const isExpanded = expandedId === word.id;
                const isEditing = editingId === word.id;

                return (
                  <Fragment key={word.id}>
                    <tr 
                      className={`hover:bg-gray-50 transition-colors group cursor-pointer ${isExpanded ? 'bg-blue-50/30' : ''}`}
                      onClick={() => toggleExpand(word.id)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <ChevronDown 
                            size={16} 
                            className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <div className="font-bold text-gray-900">{word.word}</div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  playAudio(word.word);
                                }}
                                className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                title="Listen"
                              >
                                <Volume2 size={14} />
                              </button>
                            </div>
                            <div className="text-xs text-gray-400">{word.phonetic}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 line-clamp-1 max-w-xs">
                          <span className="italic text-blue-500 mr-2">{word.meanings[0]?.partOfSpeech}</span>
                          {word.meanings[0]?.definition}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          word.testedCount >= 4 
                            ? 'bg-green-100 text-green-700' 
                            : word.testedCount > 0 
                              ? 'bg-blue-100 text-blue-700' 
                              : 'bg-gray-100 text-gray-600'
                        }`}>
                          {word.testedCount >= 4 ? 'Mastered' : word.testedCount > 0 ? `Level ${word.testedCount}` : 'New'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {new Date(word.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(word);
                            }}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(word.id);
                            }}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={5} className="px-6 py-6 bg-gray-50/50 border-b border-gray-100">
                          {isEditing && editForm ? (
                            <div className="space-y-6 max-w-4xl">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Word</label>
                                  <input 
                                    type="text" 
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={editForm.word}
                                    onChange={(e) => setEditForm({...editForm, word: e.target.value})}
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Phonetic</label>
                                  <input 
                                    type="text" 
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={editForm.phonetic}
                                    onChange={(e) => setEditForm({...editForm, phonetic: e.target.value})}
                                  />
                                </div>
                              </div>

                              <div>
                                <div className="flex justify-between items-center mb-2">
                                  <label className="block text-xs font-bold text-gray-400 uppercase">Meanings</label>
                                  <button 
                                    onClick={() => setEditForm({
                                      ...editForm, 
                                      meanings: [...editForm.meanings, { partOfSpeech: 'noun', definition: '' }]
                                    })}
                                    className="text-blue-500 hover:text-blue-600 text-xs font-bold flex items-center gap-1"
                                  >
                                    <Plus size={14} /> Add Meaning
                                  </button>
                                </div>
                                <div className="space-y-3">
                                  {editForm.meanings.map((m, idx) => (
                                    <div key={idx} className="flex gap-3 items-start">
                                      <select 
                                        className="px-2 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                                        value={m.partOfSpeech}
                                        onChange={(e) => {
                                          const newMeanings = [...editForm.meanings];
                                          newMeanings[idx].partOfSpeech = e.target.value;
                                          setEditForm({...editForm, meanings: newMeanings});
                                        }}
                                      >
                                        <option value="noun">noun</option>
                                        <option value="verb">verb</option>
                                        <option value="adj">adj</option>
                                        <option value="adv">adv</option>
                                        <option value="phrase">phrase</option>
                                      </select>
                                      <input 
                                        type="text" 
                                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                                        value={m.definition}
                                        onChange={(e) => {
                                          const newMeanings = [...editForm.meanings];
                                          newMeanings[idx].definition = e.target.value;
                                          setEditForm({...editForm, meanings: newMeanings});
                                        }}
                                      />
                                      <button 
                                        onClick={() => {
                                          const newMeanings = editForm.meanings.filter((_, i) => i !== idx);
                                          setEditForm({...editForm, meanings: newMeanings});
                                        }}
                                        className="p-2 text-gray-400 hover:text-red-500"
                                      >
                                        <Trash size={16} />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Collocations (one per line)</label>
                                  <textarea 
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm h-32"
                                    value={editForm.collocations.join('\n')}
                                    onChange={(e) => setEditForm({...editForm, collocations: e.target.value.split('\n').filter(s => s.trim())})}
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Examples (one per line)</label>
                                  <textarea 
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm h-32"
                                    value={editForm.examples.join('\n')}
                                    onChange={(e) => setEditForm({...editForm, examples: e.target.value.split('\n').filter(s => s.trim())})}
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Personal Note</label>
                                <textarea 
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm h-24"
                                  value={editForm.personalNote}
                                  onChange={(e) => setEditForm({...editForm, personalNote: e.target.value})}
                                />
                              </div>

                              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                <button 
                                  onClick={handleCancelEdit}
                                  className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
                                >
                                  <X size={16} /> Cancel
                                </button>
                                <button 
                                  onClick={handleSaveEdit}
                                  className="px-6 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2 shadow-sm"
                                >
                                  <Check size={16} /> Save Changes
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl">
                              <div className="space-y-6">
                                <div className="flex items-center gap-4 mb-2">
                                  <h3 className="text-2xl font-bold text-gray-900">{word.word}</h3>
                                  <button
                                    onClick={() => playAudio(word.word)}
                                    className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors flex items-center gap-2 text-sm font-bold"
                                  >
                                    <Volume2 size={18} /> Pronounce
                                  </button>
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Meanings</h4>
                                  <div className="space-y-4">
                                    {word.meanings.map((m, idx) => (
                                      <div key={idx} className="flex gap-3">
                                        <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[10px] font-bold uppercase h-fit mt-1 shrink-0">
                                          {m.partOfSpeech}
                                        </span>
                                        <p className="text-gray-700 leading-relaxed">{m.definition}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {word.collocations.length > 0 && (
                                  <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Collocations</h4>
                                    <div className="flex flex-wrap gap-2">
                                      {word.collocations.map((c, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                                          {c}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="space-y-6">
                                {word.examples.length > 0 && (
                                  <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Examples</h4>
                                    <ul className="space-y-3">
                                      {word.examples.map((ex, idx) => (
                                        <li key={idx} className="text-gray-600 text-sm italic border-l-2 border-blue-100 pl-4 py-1">
                                          &quot;{ex}&quot;
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {word.personalNote && (
                                  <div className="p-4 bg-yellow-50/50 rounded-xl border border-yellow-100">
                                    <h4 className="text-xs font-bold text-yellow-700 uppercase tracking-wider mb-2">Personal Note</h4>
                                    <p className="text-gray-700 text-sm whitespace-pre-wrap">{word.personalNote}</p>
                                  </div>
                                )}

                                <div className="pt-4">
                                  <button 
                                    onClick={() => handleEdit(word)}
                                    className="text-blue-600 hover:text-blue-700 text-sm font-bold flex items-center gap-2"
                                  >
                                    <Edit2 size={16} /> Edit Word Details
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
