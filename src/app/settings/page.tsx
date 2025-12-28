'use client';

import { useState, useEffect } from 'react';
import { Settings } from '@/types';
import { getSettings, saveSettings } from '@/lib/db';
import { Save } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await saveSettings(settings);
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setMessage('Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8">Loading settings...</div>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      <div className="space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        {/* Test Preferences */}
        <section>
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Test Preferences</h2>
          <div className="space-y-4">
            <label className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
              <span className="text-gray-700">Include recently tested words</span>
              <input
                type="checkbox"
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={settings.includeRecentlyTested}
                onChange={(e) => setSettings({ ...settings, includeRecentlyTested: e.target.checked })}
              />
            </label>
            <label className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
              <span className="text-gray-700">Shuffle questions</span>
              <input
                type="checkbox"
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={settings.shuffleQuestions}
                onChange={(e) => setSettings({ ...settings, shuffleQuestions: e.target.checked })}
              />
            </label>
            <label className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
              <span className="text-gray-700">Show examples in test</span>
              <input
                type="checkbox"
                className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={settings.showExamplesInTest}
                onChange={(e) => setSettings({ ...settings, showExamplesInTest: e.target.checked })}
              />
            </label>
          </div>
        </section>

        {/* SRS Intervals */}
        <section>
          <h2 className="text-xl font-semibold mb-4 text-gray-800">SRS Intervals (Days)</h2>
          <div className="grid grid-cols-4 gap-4">
            {settings.srsIntervals.map((interval, index) => (
              <div key={index} className="space-y-2">
                <label className="text-sm text-gray-500">Test {index + 1}</label>
                <input
                  type="number"
                  min="1"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  value={interval}
                  onChange={(e) => {
                    const newIntervals = [...settings.srsIntervals];
                    newIntervals[index] = parseInt(e.target.value) || 1;
                    setSettings({ ...settings, srsIntervals: newIntervals });
                  }}
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm text-gray-400 italic">Intervals for 1st, 2nd, 3rd, and 4+ tests.</p>
        </section>

        {/* Save Button */}
        <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
          <span className={`text-sm ${message.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
            {message}
          </span>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            <Save size={20} />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
