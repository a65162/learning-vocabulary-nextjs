'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getTodayWords } from '@/lib/db';
import { Play } from 'lucide-react';

export default function Header() {
  const [todayCount, setTodayCount] = useState(0);

  useEffect(() => {
    const updateCount = async () => {
      const words = await getTodayWords();
      setTodayCount(words.length);
    };

    updateCount();
    // Update count every minute in case time passes
    const interval = setInterval(updateCount, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="flex items-center justify-between max-w-6xl mx-auto px-6 h-20">
        <Link href="/today" className="flex items-center gap-2 font-extrabold text-2xl text-blue-600">
          <Image src="/logo.png" width={48} height={48} alt="logo" className="rounded-xl" /> 
          <span className="hidden sm:inline">Smart Vocab</span>
        </Link>
        
        <nav className="flex items-center gap-1 ml-8 mr-auto">
          <Link href="/add" className="px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors font-medium">
            + Add
          </Link>
          <Link href="/vocabulary" className="px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors font-medium">
            Library
          </Link>
          <Link href="/stats" className="px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors font-medium">
            Stats
          </Link>
          <Link href="/settings" className="px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors font-medium">
            Settings
          </Link>
        </nav>

        <div className="flex items-center gap-6">
          <Link href="/today" className="hidden md:flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors">
            Today&apos;s Words: 
            <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">{todayCount}</span>
          </Link>
          <Link 
            href="/test"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-100 text-sm"
          >
            <Play size={16} fill="currentColor" />
            Start Test
          </Link>
        </div>
      </div>
    </header>
  );
}
