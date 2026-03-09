import React, { useState, useEffect } from 'react';
import { VocabularyItem } from '../services/deepseek';
import { Library, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Volume2 } from 'lucide-react';

interface VocabularyBookProps {
  savedWords: VocabularyItem[];
  setSavedWords: React.Dispatch<React.SetStateAction<VocabularyItem[]>>;
}

export default function VocabularyBook({ savedWords, setSavedWords }: VocabularyBookProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Reset state if words are removed and index goes out of bounds
  useEffect(() => {
    if (savedWords.length > 0 && currentIndex >= savedWords.length) {
      setCurrentIndex(Math.max(0, savedWords.length - 1));
      setIsFlipped(false);
    }
  }, [savedWords, currentIndex]);

  if (savedWords.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-stone-50 text-stone-500">
        <Library className="w-16 h-16 mb-4 text-stone-300" />
        <h2 className="text-xl font-medium text-stone-700 mb-2">生词库是空的</h2>
        <p>在课文解析中，双击高频词汇打开卡片，将不认识的单词加入生词库，在这里进行复习。</p>
      </div>
    );
  }

  const currentWord = savedWords[currentIndex];

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % savedWords.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + savedWords.length) % savedWords.length);
    }, 150);
  };

  const handleMastered = () => {
    setIsFlipped(false);
    setTimeout(() => {
      const newWords = savedWords.filter((_, idx) => idx !== currentIndex);
      setSavedWords(newWords);
      if (currentIndex >= newWords.length) {
        setCurrentIndex(Math.max(0, newWords.length - 1));
      }
    }, 150);
  };

  return (
    <div className="flex flex-col h-full w-full bg-stone-100 p-8">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-stone-800 flex items-center gap-2">
          <Library className="w-6 h-6 text-indigo-600" />
          生词库复习
        </h2>
        <div className="text-stone-500 font-medium bg-white px-4 py-2 rounded-full shadow-sm border border-stone-200">
          {currentIndex + 1} / {savedWords.length}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div 
          className="w-full max-w-2xl aspect-[4/3] relative perspective-1000 cursor-pointer group"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <div className={`w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
            {/* Front of card */}
            <div className="absolute inset-0 backface-hidden bg-white rounded-3xl shadow-xl border border-stone-200 flex flex-col items-center justify-center p-12 text-center hover:shadow-2xl transition-shadow">
              <div className="flex items-center gap-4 mb-6">
                <span className="text-6xl font-bold text-stone-800">{currentWord.word}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    window.speechSynthesis.cancel();
                    const utterance = new SpeechSynthesisUtterance(currentWord.word);
                    utterance.lang = 'en-US';
                    const voices = window.speechSynthesis.getVoices();
                    const enVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Premium')))
                                 || voices.find(v => v.lang.startsWith('en'));
                    if (enVoice) utterance.voice = enVoice;
                    window.speechSynthesis.speak(utterance);
                  }}
                  className="p-3 hover:bg-stone-100 rounded-full text-stone-400 hover:text-emerald-600 transition-colors"
                  title="朗读单词"
                >
                  <Volume2 className="w-8 h-8" />
                </button>
              </div>
              <span className="text-lg text-stone-400 bg-stone-50 px-6 py-2 rounded-full border border-stone-100">点击卡片查看释义</span>
            </div>

            {/* Back of card */}
            <div className="absolute inset-0 backface-hidden bg-white rounded-3xl shadow-xl border border-stone-200 rotate-y-180 flex flex-col p-10 overflow-y-auto custom-scrollbar">
              <div className="flex items-center justify-between mb-6 border-b border-stone-100 pb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <h3 className="text-4xl font-bold text-stone-800">{currentWord.word}</h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      window.speechSynthesis.cancel();
                      const utterance = new SpeechSynthesisUtterance(currentWord.word);
                      utterance.lang = 'en-US';
                      const voices = window.speechSynthesis.getVoices();
                      const enVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Premium')))
                                   || voices.find(v => v.lang.startsWith('en'));
                      if (enVoice) utterance.voice = enVoice;
                      window.speechSynthesis.speak(utterance);
                    }}
                    className="p-2 hover:bg-stone-100 rounded-full text-stone-400 hover:text-emerald-600 transition-colors"
                    title="朗读单词"
                  >
                    <Volume2 className="w-6 h-6" />
                  </button>
                </div>
                <span className="text-lg font-medium text-emerald-600 bg-emerald-50 px-4 py-1 rounded-full">
                  {currentWord.partOfSpeech}
                </span>
              </div>
              
              <div className="space-y-6 flex-1">
                <div>
                  <h4 className="text-sm text-stone-400 mb-2">中文释义</h4>
                  <p className="text-2xl text-stone-700 font-medium">{currentWord.meaning}</p>
                </div>

                {currentWord.otherForms && currentWord.otherForms.length > 0 && (
                  <div>
                    <h4 className="text-sm text-stone-400 mb-2">其他形式</h4>
                    <div className="flex flex-wrap gap-2">
                      {currentWord.otherForms.map((form, i) => (
                        <span key={i} className="text-sm bg-stone-100 text-stone-600 px-3 py-1 rounded-lg">
                          {form}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {currentWord.exampleSentence && (
                  <div>
                    <h4 className="text-sm text-stone-400 mb-2">工程造价专业例句</h4>
                    <p className="text-lg text-stone-700 bg-stone-50 p-4 rounded-xl border border-stone-100">
                      {currentWord.exampleSentence}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-8 flex items-center justify-center gap-6">
        <button 
          onClick={(e) => { e.stopPropagation(); handlePrev(); }}
          className="p-4 rounded-full bg-white shadow-md hover:bg-stone-50 text-stone-600 transition-colors hover:scale-105 transform"
          title="上一个"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        
        <button 
          onClick={(e) => { e.stopPropagation(); handleNext(); }}
          className="flex items-center gap-2 px-8 py-4 rounded-full bg-orange-100 text-orange-700 hover:bg-orange-200 font-bold shadow-md transition-colors hover:scale-105 transform"
        >
          <XCircle className="w-6 h-6" />
          未掌握
        </button>

        <button 
          onClick={(e) => { e.stopPropagation(); handleMastered(); }}
          className="flex items-center gap-2 px-8 py-4 rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-200 font-bold shadow-md transition-colors hover:scale-105 transform"
        >
          <CheckCircle2 className="w-6 h-6" />
          已掌握
        </button>

        <button 
          onClick={(e) => { e.stopPropagation(); handleNext(); }}
          className="p-4 rounded-full bg-white shadow-md hover:bg-stone-50 text-stone-600 transition-colors hover:scale-105 transform"
          title="下一个"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
