'use client';

import { useState, useEffect, useMemo } from 'react';
import { VocabularyWord } from '@/types';
import { getAllWords } from '@/lib/db';
import { isReadyForReview } from '@/lib/srs';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { TrendingUp, Award, BookOpen, Calendar } from 'lucide-react';

export default function StatsPage() {
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadWords = async () => {
      const allWords = await getAllWords();
      setWords(allWords);
      setIsLoading(false);
    };
    loadWords();
  }, []);

  const stats = useMemo(() => {
    const total = words.length;
    const mastered = words.filter(w => w.testedCount >= 4).length;
    const learning = words.filter(w => w.testedCount > 0 && w.testedCount < 4).length;
    const newWords = words.filter(w => w.testedCount === 0).length;
    const readyToReview = words.filter(isReadyForReview).length;

    // Familiarity distribution
    const familiarityData = [
      { name: 'New', value: newWords, color: '#94a3b8' },
      { name: 'Learning', value: learning, color: '#3b82f6' },
      { name: 'Mastered', value: mastered, color: '#22c55e' },
    ];

    // Daily learning trend (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      return d;
    }).reverse();

    const trendData = last7Days.map(date => {
      const count = words.filter(w => {
        const createdDate = new Date(w.createdAt);
        createdDate.setHours(0, 0, 0, 0);
        return createdDate.getTime() === date.getTime();
      }).length;
      return {
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        count
      };
    });

    return { total, mastered, learning, newWords, readyToReview, familiarityData, trendData };
  }, [words]);

  if (isLoading) return <div className="p-8 text-center">Loading statistics...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Learning Statistics</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 text-gray-400 mb-2">
            <BookOpen size={18} />
            <span className="text-sm font-bold uppercase tracking-wider">Total Words</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 text-green-500 mb-2">
            <Award size={18} />
            <span className="text-sm font-bold uppercase tracking-wider">Mastered</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.mastered}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 text-blue-500 mb-2">
            <TrendingUp size={18} />
            <span className="text-sm font-bold uppercase tracking-wider">Learning</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.learning}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 text-orange-500 mb-2">
            <Calendar size={18} />
            <span className="text-sm font-bold uppercase tracking-wider">Ready to Review</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.readyToReview}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Learning Trend Chart */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold mb-6">Daily Learning Trend</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Familiarity Distribution Chart */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold mb-6">Familiarity Distribution</h2>
          <div className="h-80 w-full flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.familiarityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.familiarityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-4 pr-8">
              {stats.familiarityData.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-900">{item.value}</span>
                    <span className="text-xs text-gray-400">{item.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
