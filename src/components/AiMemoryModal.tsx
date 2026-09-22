import React, { useState } from 'react';
import { X, Brain, Plus, Trash2, CheckCircle2, Sparkles, School, Code, BookMarked, History } from 'lucide-react';
import { academicMemory, LearnedRule } from '../lib/academicMemory';

interface AiMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  university: string;
}

export const AiMemoryModal: React.FC<AiMemoryModalProps> = ({
  isOpen,
  onClose,
  university,
}) => {
  const [memoryState, setMemoryState] = useState(() => academicMemory.getState());
  const [newInstruction, setNewInstruction] = useState('');
  const [newCategory, setNewCategory] = useState<LearnedRule['category']>('formatting');
  const [activeTab, setActiveTab] = useState<'rules' | 'profile'>('rules');

  if (!isOpen) return null;

  const refreshState = () => {
    setMemoryState(academicMemory.getState());
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInstruction.trim()) return;
    academicMemory.addRule(newInstruction.trim(), newCategory, 'user_explicit');
    setNewInstruction('');
    refreshState();
  };

  const handleDeleteRule = (id: string) => {
    academicMemory.removeRule(id);
    refreshState();
  };

  const handleUpdateLanguage = (lang: string) => {
    academicMemory.updatePreferredLanguage(lang);
    refreshState();
  };

  const handleUpdateCitation = (style: 'IEEE' | 'APA' | 'Chicago' | 'ACM') => {
    academicMemory.updateCitationStyle(style);
    refreshState();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-5 my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-xs">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">AI Continuous Memory & Learning</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {memoryState.rules.length} Rules Active
                </span>
              </div>
              <p className="text-xs text-slate-500">
                The assistant self-learns from your commands and enforces your course requirements over time.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 gap-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`pb-2 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'rules'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Learned Directives & Rules ({memoryState.rules.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`pb-2 transition-colors cursor-pointer border-b-2 ${
              activeTab === 'profile'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Academic Profile & Style
          </button>
        </div>

        {activeTab === 'rules' ? (
          <div className="space-y-4">
            {/* Add New Learned Rule Form */}
            <form onSubmit={handleAddRule} className="p-3.5 bg-indigo-50/40 border border-indigo-100 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Teach the Assistant a New Rule</span>
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as LearnedRule['category'])}
                  className="text-[11px] bg-white border border-indigo-200 rounded-lg px-2 py-1 text-slate-700 focus:outline-none"
                >
                  <option value="formatting">Formatting (LaTeX/Tables)</option>
                  <option value="coding">Coding & Algorithms</option>
                  <option value="citation">Citation & References</option>
                  <option value="assignment">Assignment Standard</option>
                  <option value="pedagogy">Explanation Depth</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newInstruction}
                  onChange={(e) => setNewInstruction(e.target.value)}
                  placeholder="e.g. Always write code in C++17 with comprehensive comments and Big-O..."
                  className="flex-1 p-2 bg-white border border-indigo-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Teach</span>
                </button>
              </div>
              <p className="text-[10px] text-indigo-600/80">
                You can also teach directly in chat: type <em>"Remember that..."</em> or <em>"From now on always..."</em>.
              </p>
            </form>

            {/* List of Rules */}
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {memoryState.rules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-700">
                        {rule.category}
                      </span>
                      {rule.source === 'auto_extracted' ? (
                        <span className="text-[10px] text-indigo-600 font-medium">Auto-Learned from Chat</span>
                      ) : (
                        <span className="text-[10px] text-emerald-600 font-medium">User Taught</span>
                      )}
                    </div>
                    <p className="text-slate-800 font-medium leading-relaxed">{rule.instruction}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteRule(rule.id)}
                    className="text-slate-400 hover:text-red-600 p-1 rounded-md transition-colors cursor-pointer"
                    title="Delete rule"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Preferred Language */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Code className="w-4 h-4 text-indigo-600" />
                <span>Preferred Programming Language</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {['Python', 'C++', 'Java', 'TypeScript', 'C', 'MATLAB'].map((lang) => (
                  <button
                    type="button"
                    key={lang}
                    onClick={() => handleUpdateLanguage(lang)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      memoryState.preferredLanguage === lang
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Citation Style */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <BookMarked className="w-4 h-4 text-indigo-600" />
                <span>Citation & Bibliography Standard</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {(['IEEE', 'APA', 'Chicago', 'ACM'] as const).map((style) => (
                  <button
                    type="button"
                    key={style}
                    onClick={() => handleUpdateCitation(style)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      memoryState.citationStyle === style
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {style} Standard
                  </button>
                ))}
              </div>
            </div>

            {/* University */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <School className="w-4 h-4 text-indigo-600" />
                  <span>Institutional Baseline</span>
                </div>
                <div className="text-[11px] text-slate-500">{university}</div>
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                Calibrated
              </span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-indigo-600" />
            <span>Learned across {memoryState.totalTurnsLearned} academic interactions</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-all cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
