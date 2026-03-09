import React, { useState, useEffect } from 'react';
import { X, Save, Settings, AlertCircle } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AVAILABLE_MODELS = [
  'deepseek-chat',
  'doubao-seed-2-0-code-preview-260215',
  'doubao-seed-2-0-lite-260215',
  'doubao-seed-2-0-mini-260215',
  'glm-4-7-251222'
];

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [apiKey, setApiKey] = useState('');
  const [baseURL, setBaseURL] = useState('');
  const [model, setModel] = useState('');
  const [isCustomModel, setIsCustomModel] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setApiKey(localStorage.getItem('apiKey') || '0757a704-8907-4d70-ac4d-2c2fd2d408db');
      setBaseURL(localStorage.getItem('baseURL') || 'https://api.deepseek.com');
      const savedModel = localStorage.getItem('model') || 'deepseek-chat';
      setModel(savedModel);
      setIsCustomModel(!AVAILABLE_MODELS.includes(savedModel));
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('apiKey', apiKey.trim());
    localStorage.setItem('baseURL', baseURL.trim());
    localStorage.setItem('model', model.trim());
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-stone-100">
          <h2 className="text-xl font-bold text-stone-800 flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-600" />
            模型设置
          </h2>
          <button onClick={onClose} className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-3 text-sm text-amber-800">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
            <p>
              <strong>提示：</strong> 如果您使用的是豆包或 GLM 模型，您的 API Key 可能是由第三方聚合平台（如硅基流动 SiliconFlow）提供的。
              请务必将 <strong>Base URL</strong> 修改为该平台提供的地址（例如：<code>https://api.siliconflow.cn/v1</code>）。
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">API Key</label>
            <input 
              type="text" 
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-4 py-2 border border-stone-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono text-sm"
              placeholder="sk-..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Base URL</label>
            <input 
              type="text" 
              value={baseURL}
              onChange={(e) => setBaseURL(e.target.value)}
              className="w-full px-4 py-2 border border-stone-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono text-sm"
              placeholder="https://api.deepseek.com"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-stone-700">选择模型</label>
              <button 
                onClick={() => setIsCustomModel(!isCustomModel)}
                className="text-xs text-indigo-600 hover:text-indigo-700"
              >
                {isCustomModel ? "使用预设列表" : "手动输入模型名称"}
              </button>
            </div>
            
            {isCustomModel ? (
              <input 
                type="text" 
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-4 py-2 border border-stone-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono text-sm"
                placeholder="输入完整的模型名称..."
              />
            ) : (
              <select 
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-4 py-2 border border-stone-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white font-mono text-sm"
              >
                {AVAILABLE_MODELS.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-stone-100 bg-stone-50 flex justify-end">
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            保存设置
          </button>
        </div>
      </div>
    </div>
  );
}
