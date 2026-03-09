import React, { useState } from 'react';
import TextAnalysis from './components/TextAnalysis';
import AIAssistant, { Message } from './components/AIAssistant';
import VocabularyBook from './components/VocabularyBook';
import Textbook from './components/Textbook';
import ExerciseAnalysis from './components/ExerciseAnalysis';
import VoiceCall from './components/VoiceCall';
import { BookOpen, Bot, GraduationCap, Library, Book, Target, Phone } from 'lucide-react';
import { VocabularyItem } from './services/deepseek';

export default function App() {
  const [activeTab, setActiveTab] = useState<'textbook' | 'analysis' | 'exercise' | 'assistant' | 'vocabulary' | 'voice'>('textbook');
  const [selectedModel, setSelectedModel] = useState(() => {
    const model = localStorage.getItem('selectedModel');
    if (model === 'Doubao_scene_SLM_Doubao_realtime_voice_model2000000650693446978') {
      return 'doubao-seed-2-0-pro-260215';
    }
    return model || 'doubao-seed-2-0-pro-260215';
  });

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    localStorage.setItem('selectedModel', model);
  };

  // Shared State for Text Analysis
  const [text, setText] = useState('');
  const [translation, setTranslation] = useState('');
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([]);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isExtractingVocab, setIsExtractingVocab] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Shared State for Exercise Analysis
  const [exerciseText, setExerciseText] = useState('');
  const [triggerExerciseAnalysis, setTriggerExerciseAnalysis] = useState(false);

  // Shared State for Vocabulary Book
  const [savedWords, setSavedWords] = useState<VocabularyItem[]>([]);

  // Shared State for AI Assistant
  const [messages, setMessages] = useState<Message[]>([]);

  const handleNavigateToAnalysis = (selectedText: string) => {
    setText(selectedText);
    setActiveTab('analysis');
  };

  const handleNavigateToExercise = (selectedText: string) => {
    setExerciseText(selectedText);
    setTriggerExerciseAnalysis(true);
    setActiveTab('exercise');
  };

  return (
    <div className="flex h-screen w-full bg-stone-100 font-sans text-stone-900 overflow-hidden">
      {/* Sidebar Navigation */}
      <div className="w-64 bg-stone-900 text-stone-300 flex flex-col shadow-2xl z-20">
        <div className="p-6 flex items-center gap-3 border-b border-stone-800">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">AI<br/><span className="text-emerald-400 text-sm">英语学习平台</span></h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setActiveTab('textbook')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'textbook' 
                ? 'bg-emerald-500/10 text-emerald-400 font-medium border border-emerald-500/20' 
                : 'hover:bg-stone-800 hover:text-stone-100 border border-transparent'
            }`}
          >
            <Book className={`w-5 h-5 ${activeTab === 'textbook' ? 'text-emerald-400' : 'text-stone-400'}`} />
            教材笔记本
          </button>

          <button
            onClick={() => setActiveTab('analysis')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'analysis' 
                ? 'bg-indigo-500/10 text-indigo-400 font-medium border border-indigo-500/20' 
                : 'hover:bg-stone-800 hover:text-stone-100 border border-transparent'
            }`}
          >
            <BookOpen className={`w-5 h-5 ${activeTab === 'analysis' ? 'text-indigo-400' : 'text-stone-400'}`} />
            课文解析
          </button>

          <button
            onClick={() => setActiveTab('exercise')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'exercise' 
                ? 'bg-amber-500/10 text-amber-400 font-medium border border-amber-500/20' 
                : 'hover:bg-stone-800 hover:text-stone-100 border border-transparent'
            }`}
          >
            <Target className={`w-5 h-5 ${activeTab === 'exercise' ? 'text-amber-400' : 'text-stone-400'}`} />
            习题解析
          </button>

          <button
            onClick={() => setActiveTab('vocabulary')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'vocabulary' 
                ? 'bg-rose-500/10 text-rose-400 font-medium border border-rose-500/20' 
                : 'hover:bg-stone-800 hover:text-stone-100 border border-transparent'
            }`}
          >
            <Library className={`w-5 h-5 ${activeTab === 'vocabulary' ? 'text-rose-400' : 'text-stone-400'}`} />
            生词库
          </button>
          
          <button
            onClick={() => setActiveTab('assistant')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'assistant' 
                ? 'bg-cyan-500/10 text-cyan-400 font-medium border border-cyan-500/20' 
                : 'hover:bg-stone-800 hover:text-stone-100 border border-transparent'
            }`}
          >
            <Bot className={`w-5 h-5 ${activeTab === 'assistant' ? 'text-cyan-400' : 'text-stone-400'}`} />
            AI 助教
          </button>

          <button
            onClick={() => setActiveTab('voice')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'voice' 
                ? 'bg-fuchsia-500/10 text-fuchsia-400 font-medium border border-fuchsia-500/20' 
                : 'hover:bg-stone-800 hover:text-stone-100 border border-transparent'
            }`}
          >
            <Phone className={`w-5 h-5 ${activeTab === 'voice' ? 'text-fuchsia-400' : 'text-stone-400'}`} />
            语音通话
          </button>
        </nav>

        <div className="p-6 border-t border-stone-800 text-xs text-stone-500">
          Powered by Volcengine
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 h-full relative overflow-hidden bg-white">
        {activeTab === 'textbook' ? (
          <Textbook 
            onNavigateToAnalysis={handleNavigateToAnalysis}
            onNavigateToExercise={handleNavigateToExercise}
          />
        ) : activeTab === 'analysis' ? (
          <TextAnalysis 
            text={text}
            setText={setText}
            translation={translation}
            setTranslation={setTranslation}
            vocabulary={vocabulary}
            setVocabulary={setVocabulary}
            isTranslating={isTranslating}
            setIsTranslating={setIsTranslating}
            isExtractingVocab={isExtractingVocab}
            setIsExtractingVocab={setIsExtractingVocab}
            error={analysisError}
            setError={setAnalysisError}
            savedWords={savedWords}
            setSavedWords={setSavedWords}
            selectedModel={selectedModel}
            onSelectModel={handleModelChange}
          />
        ) : activeTab === 'exercise' ? (
          <ExerciseAnalysis 
            initialText={exerciseText}
            triggerAnalysis={triggerExerciseAnalysis}
            onAnalysisComplete={() => setTriggerExerciseAnalysis(false)}
          />
        ) : activeTab === 'assistant' ? (
          <AIAssistant 
            messages={messages}
            setMessages={setMessages}
            selectedModel={selectedModel}
            onSelectModel={handleModelChange}
          />
        ) : activeTab === 'voice' ? (
          <VoiceCall selectedModel={selectedModel} />
        ) : (
          <VocabularyBook 
            savedWords={savedWords}
            setSavedWords={setSavedWords}
          />
        )}
      </div>
    </div>
  );
}
