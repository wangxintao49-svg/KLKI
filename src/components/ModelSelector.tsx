import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Cpu, Check } from 'lucide-react';

export const MODEL_SERIES: Record<string, string[]> = {
  "DeepSeek": ["deepseek-v3-2-251201", "deepseek-r1-250528"],
  "Qwen": ["qwen3-0-6b-20250429", "qwen3-8b-20250429", "qwen3-14b-20250429", "qwen3-32b-20250429", "qwen2-5-72b-20240919"],
  "GLM": ["glm-4-7-251222"],
  "Kimi": ["kimi-k2-thinking-251104"],
  "豆包": [
    "doubao-seed-2-0-code-preview-260215", 
    "doubao-seed-1-8-251228", 
    "doubao-seed-2-0-lite-260215", 
    "doubao-seed-2-0-mini-260215", 
    "doubao-seed-2-0-pro-260215", 
    "doubao-seed-code-preview-251028", 
    "doubao-seed-1-6-lite-251015", 
    "doubao-seed-translation-250915"
  ]
};

interface Props {
  selectedModel: string;
  onSelectModel: (model: string) => void;
  position?: 'top-right' | 'bottom-left';
}

export default function ModelSelector({ selectedModel, onSelectModel, position = 'top-right' }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSeries, setActiveSeries] = useState<string>("全部");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const seriesKeys = ["全部", ...Object.keys(MODEL_SERIES)];

  const renderModels = () => {
    if (activeSeries === "全部") {
      return Object.entries(MODEL_SERIES).map(([series, models]) => (
        <div key={series} className="mb-4 last:mb-0">
          <div className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2 px-2">{series}</div>
          <div className="space-y-1">
            {models.map(m => (
              <button
                key={m}
                onClick={() => { onSelectModel(m); setIsOpen(false); }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between transition-colors ${selectedModel === m ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-stone-700 hover:bg-stone-100'}`}
              >
                <span className="truncate">{m}</span>
                {selectedModel === m && <Check className="w-4 h-4 shrink-0 text-indigo-600" />}
              </button>
            ))}
          </div>
        </div>
      ));
    }

    return (
      <div className="space-y-1">
        {MODEL_SERIES[activeSeries].map(m => (
          <button
            key={m}
            onClick={() => { onSelectModel(m); setIsOpen(false); }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between transition-colors ${selectedModel === m ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-stone-700 hover:bg-stone-100'}`}
          >
            <span className="truncate">{m}</span>
            {selectedModel === m && <Check className="w-4 h-4 shrink-0 text-indigo-600" />}
          </button>
        ))}
      </div>
    );
  };

  const dropdownClass = position === 'top-right' 
    ? "absolute right-0 mt-2 w-[520px] bg-white border border-stone-200 rounded-2xl shadow-2xl flex overflow-hidden animate-in fade-in slide-in-from-top-2"
    : "absolute left-0 bottom-full mb-2 w-[520px] bg-white border border-stone-200 rounded-2xl shadow-2xl flex overflow-hidden animate-in fade-in slide-in-from-bottom-2";

  return (
    <div className="relative z-50" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white border border-stone-200 hover:border-indigo-300 hover:bg-indigo-50 text-stone-700 px-3 py-1.5 rounded-lg shadow-sm transition-all"
      >
        <Cpu className="w-4 h-4 text-indigo-500" />
        <span className="text-sm font-medium max-w-[180px] truncate">{selectedModel}</span>
        <ChevronDown className="w-4 h-4 text-stone-400" />
      </button>

      {isOpen && (
        <div className={dropdownClass}>
          {/* Left Sidebar: Series */}
          <div className="w-1/3 bg-stone-50 border-r border-stone-100 p-2 flex flex-col gap-1">
            {seriesKeys.map(series => (
              <button
                key={series}
                onClick={() => setActiveSeries(series)}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeSeries === series ? 'bg-white shadow-sm text-indigo-600' : 'text-stone-600 hover:bg-stone-200/50'}`}
              >
                {series}
              </button>
            ))}
          </div>
          
          {/* Right Area: Models */}
          <div className="w-2/3 p-3 max-h-[400px] overflow-y-auto custom-scrollbar">
            {renderModels()}
          </div>
        </div>
      )}
    </div>
  );
}
