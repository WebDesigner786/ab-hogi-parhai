import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Trash2,
  School,
  Cpu,
  CheckCircle2,
  Sparkles,
  Key,
  Globe,
  Brain,
  ExternalLink,
} from 'lucide-react';
import {
  AI_PROVIDERS,
  AIProviderId,
  intelligenceManager,
} from '../lib/intelligenceProviders';
import { academicMemory } from '../lib/academicMemory';
import { University } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  university: University;
  onSelectUniversity: (uni: University) => void;
  strictGrounding: boolean;
  onToggleStrictGrounding: () => void;
  onClearCorpus: () => void;
  onOpenAiMemory?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  university,
  onSelectUniversity,
  strictGrounding,
  onToggleStrictGrounding,
  onClearCorpus,
  onOpenAiMemory,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeProviderId, setActiveProviderId] = useState<AIProviderId>(
    () => intelligenceManager.getActiveProviderId()
  );
  const [selectedModel, setSelectedModel] = useState<string>(() =>
    intelligenceManager.getSelectedModel()
  );
  const [customKey, setCustomKey] = useState<string>(() =>
    intelligenceManager.getApiKey(intelligenceManager.getActiveProviderId())
  );
  const [saveKeySuccess, setSaveKeySuccess] = useState(false);

  if (!isOpen) return null;

  const universities: University[] = [
    'NUST',
    'FAST',
    'GIKI',
    'COMSATS',
    'LUMS',
    'UET',
    'Other',
  ];

  const currentProvider =
    AI_PROVIDERS.find((p) => p.id === activeProviderId) || AI_PROVIDERS[0];

  const handleProviderChange = (id: AIProviderId) => {
    setActiveProviderId(id);
    const provider = AI_PROVIDERS.find((p) => p.id === id) || AI_PROVIDERS[0];
    setSelectedModel(provider.defaultModel);
    setCustomKey(intelligenceManager.getApiKey(id));
    intelligenceManager.setActiveProvider(id, provider.defaultModel);
  };

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    intelligenceManager.setSelectedModel(model);
  };

  const handleSaveApiKey = () => {
    intelligenceManager.setApiKey(activeProviderId, customKey);
    setSaveKeySuccess(true);
    setTimeout(() => setSaveKeySuccess(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-5 my-8 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-900 text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Workspace Settings & Intelligence</h2>
              <p className="text-[11px] text-slate-500">
                Configure AI providers (Gemini, ChatGPT, Groq, Free APIs), memory, and Netlify resilience.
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

        {/* AI Intelligence Provider Selection */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>Intelligence Engine Provider</span>
            </label>
            <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              {currentProvider.badge}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {AI_PROVIDERS.map((provider) => {
              const isSelected = activeProviderId === provider.id;
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => handleProviderChange(provider.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-700 bg-emerald-50/60 ring-1 ring-emerald-700'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-800">{provider.name}</span>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-snug">{provider.description}</p>
                </button>
              );
            })}
          </div>

          {/* Model Selector within Provider */}
          <div className="pt-1.5 flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-600 shrink-0">Model:</span>
            <select
              value={selectedModel}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-700"
            >
              {currentProvider.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.freeTier ? '(Free Tier)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Optional Key for Direct / Netlify Static Usage */}
          {activeProviderId !== 'academic_builtin' && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <Key className="w-3 h-3 text-slate-500" />
                  <span>{currentProvider.name} API Key (for Netlify / Direct Calling)</span>
                </label>
                {activeProviderId === 'groq' && (
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-emerald-700 hover:underline flex items-center gap-0.5"
                  >
                    <span>Get Free Groq Key</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
                {activeProviderId === 'openrouter' && (
                  <a
                    href="https://openrouter.ai/keys"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-emerald-700 hover:underline flex items-center gap-0.5"
                  >
                    <span>Get Free OpenRouter Key</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={customKey}
                  onChange={(e) => setCustomKey(e.target.value)}
                  placeholder={`Paste ${currentProvider.name} key (saved securely in your browser)`}
                  className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
                <button
                  type="button"
                  onClick={handleSaveApiKey}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors shrink-0"
                >
                  {saveKeySuccess ? 'Saved!' : 'Save Key'}
                </button>
              </div>
              <p className="text-[10px] text-slate-400">
                Optional: If left blank, requests use the server-side API or fall back to the built-in resilient academic engine.
              </p>
            </div>
          )}
        </div>

        {/* University Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <School className="w-4 h-4 text-emerald-700" />
            <span>Target University / Institution</span>
          </label>
          <select
            value={university}
            onChange={(e) => {
              const val = e.target.value as University;
              onSelectUniversity(val);
              academicMemory.updateUniversity(val);
            }}
            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          >
            {universities.map((uni) => (
              <option key={uni} value={uni}>
                {uni}
              </option>
            ))}
          </select>
          <p className="text-[10px] text-slate-400">
            Adapts document headers, rubric weights, and citation format to institutional standards.
          </p>
        </div>

        {/* Netlify & Cloud Run Deployment Status */}
        <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-emerald-950">
              <Globe className="w-4 h-4 text-emerald-700" />
              <span>Netlify & Cloud Run Resilient Mode</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Active & Protected
            </span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Equipped with <code>netlify.toml</code>, serverless functions (<code>/.netlify/functions/api</code>), and direct client-side intelligence fallback so your deployment never crashes or times out.
          </p>
        </div>

        {/* Strict Grounding Toggle */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-800">Strict Academic Grounding Mode</div>
            <div className="text-[11px] text-slate-500">
              Disallow speculative answers if source proof is absent in your corpus.
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleStrictGrounding}
            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
              strictGrounding ? 'bg-emerald-700' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                strictGrounding ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Clear Corpus Action */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-800">Reset Workspace Corpus</div>
            <div className="text-[11px] text-slate-400">Remove uploaded documents and chat history</div>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearCorpus();
                  setConfirmReset(false);
                  onClose();
                }}
                className="text-xs text-white font-semibold bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs text-slate-600 hover:bg-slate-100 px-2 py-1.5 rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-semibold bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Data</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
