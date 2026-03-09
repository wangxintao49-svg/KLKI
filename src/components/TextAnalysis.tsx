import React, { useState, useRef, useEffect } from 'react';
import { streamTranslation, extractVocabulary, findTranslationMatch, VocabularyItem } from '../services/deepseek';
import { Loader2, BookOpen, Languages, Sparkles, Target, ArrowLeft, BookmarkPlus, BookmarkCheck, Users, Volume2, Type } from 'lucide-react';
import ModelSelector from './ModelSelector';
import RollCall from './RollCall';

interface TextAnalysisProps {
  text: string;
  setText: (text: string) => void;
  translation: string;
  setTranslation: React.Dispatch<React.SetStateAction<string>>;
  vocabulary: VocabularyItem[];
  setVocabulary: (vocab: VocabularyItem[]) => void;
  isTranslating: boolean;
  setIsTranslating: (analyzing: boolean) => void;
  isExtractingVocab: boolean;
  setIsExtractingVocab: (analyzing: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  savedWords: VocabularyItem[];
  setSavedWords: React.Dispatch<React.SetStateAction<VocabularyItem[]>>;
  selectedModel: string;
  onSelectModel: (model: string) => void;
}

export default function TextAnalysis({
  text, setText, translation, setTranslation, vocabulary, setVocabulary, isTranslating, setIsTranslating, isExtractingVocab, setIsExtractingVocab, error, setError, savedWords, setSavedWords, selectedModel, onSelectModel
}: TextAnalysisProps) {
  const [selectedText, setSelectedText] = useState('');
  const [popupPos, setPopupPos] = useState({ x: 0, y: 0 });
  const [highlightedChinese, setHighlightedChinese] = useState('');
  const [isMatching, setIsMatching] = useState(false);
  const [expandedWord, setExpandedWord] = useState<string | null>(null);
  const [isVocabExpanded, setIsVocabExpanded] = useState(false);
  const [isRollCallOpen, setIsRollCallOpen] = useState(false);
  const [translationReasoning, setTranslationReasoning] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [selectionRange, setSelectionRange] = useState({ start: 0, end: 0 });
  const [showActionPopup, setShowActionPopup] = useState(false);
  const [englishFontSize, setEnglishFontSize] = useState(20); // Default font size 20px
  const [chineseFontSize, setChineseFontSize] = useState(18); // Default font size 18px

  useEffect(() => {
    // Trigger voice loading early
    window.speechSynthesis.getVoices();
  }, []);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    
    setIsTranslating(true);
    setIsExtractingVocab(true);
    setError(null);
    setTranslation('');
    setVocabulary([]);
    setHighlightedChinese('');
    setSelectedText('');
    setTranslationReasoning('');

    try {
      // 1. Stream Translation
      const tPromise = streamTranslation(text, (chunk, reasoningChunk) => {
        setTranslation(prev => prev + chunk);
        if (reasoningChunk) {
          setTranslationReasoning(prev => prev + reasoningChunk);
        }
      }).finally(() => setIsTranslating(false));

      // 2. Extract Vocabulary
      const vPromise = extractVocabulary(text)
        .then(vocab => setVocabulary(vocab))
        .catch(err => {
          console.error("Vocab extraction error:", err);
          // Don't throw here so translation can still finish
        })
        .finally(() => setIsExtractingVocab(false));

      await Promise.all([tPromise, vPromise]);
    } catch (err: any) {
      setError(err.message || "分析失败，请稍后重试。");
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    if (start !== end) {
      setSelectedText(target.value.substring(start, end));
      setSelectionRange({ start, end });
      setPopupPos({ x: e.clientX, y: e.clientY - 60 });
      setShowActionPopup(true);
    } else {
      setSelectedText('');
      setShowActionPopup(false);
    }
  };

  const handleMouseDown = () => {
    // Clear selection popup when starting a new selection
    setSelectedText('');
    setShowActionPopup(false);
  };

  const handleMatch = async (e: React.MouseEvent) => {
    e.preventDefault(); // Keep textarea focus
    if (!selectedText || !translation) return;
    
    setIsMatching(true);
    setShowActionPopup(false);
    try {
      const match = await findTranslationMatch(text, translation, selectedText);
      setHighlightedChinese(match);
    } catch (err) {
      console.error(err);
    } finally {
      setIsMatching(false);
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(selectionRange.start, selectionRange.end);
      }
    }
  };

  const handleSpeak = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!selectedText) return;

    setShowActionPopup(false);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(selectedText);
    utterance.lang = 'en-US';
    utterance.rate = 0.85; // Slightly slower for natural rhythm
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const enVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Premium')))
                 || voices.find(v => v.lang.startsWith('en'));
    if (enVoice) {
      utterance.voice = enVoice;
    }

    window.speechSynthesis.speak(utterance);

    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(selectionRange.start, selectionRange.end);
    }
  };

  const toggleSavedWord = (word: VocabularyItem) => {
    const exists = savedWords.some(w => w.word === word.word);
    if (exists) {
      setSavedWords(savedWords.filter(w => w.word !== word.word));
    } else {
      setSavedWords([...savedWords, word]);
    }
  };

  const renderTranslation = () => {
    if (!highlightedChinese || !translation.includes(highlightedChinese)) {
      return translation;
    }
    const parts = translation.split(highlightedChinese);
    return (
      <>
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            {part}
            {i < parts.length - 1 && (
              <mark className="bg-emerald-200 text-emerald-900 font-bold rounded px-1 transition-colors duration-300">
                {highlightedChinese}
              </mark>
            )}
          </React.Fragment>
        ))}
      </>
    );
  };

  const getFreqColor = (freq: string) => {
    switch (freq) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'low': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-stone-100 text-stone-700 border-stone-200';
    }
  };

  const getFreqLabel = (freq: string) => {
    switch (freq) {
      case 'high': return '高频';
      case 'medium': return '中频';
      case 'low': return '低频';
      default: return '未知';
    }
  };

  if (isRollCallOpen) {
    return <RollCall onClose={() => setIsRollCallOpen(false)} />;
  }

  if (isVocabExpanded) {
    return (
      <div className="absolute inset-0 z-40 bg-stone-50 flex flex-col overflow-hidden animate-in fade-in duration-200">
        <div className="bg-white border-b border-stone-200 p-4 flex items-center justify-between shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsVocabExpanded(false)}
              className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">返回课文解析</span>
            </button>
            <h2 className="text-xl font-bold text-stone-800 flex items-center gap-2 border-l border-stone-200 pl-4">
              <Sparkles className="w-5 h-5 text-amber-500" />
              四六级高频词汇卡片
            </h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {vocabulary.map((item, index) => {
              const isSaved = savedWords.some(w => w.word === item.word);
              return (
                <div key={index} className="bg-white rounded-2xl shadow-md border border-stone-200 overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
                  <div className="p-5 border-b border-stone-100 bg-stone-50/50 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-2xl font-bold text-stone-800">{item.word}</h3>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.speechSynthesis.cancel();
                            const utterance = new SpeechSynthesisUtterance(item.word);
                            utterance.lang = 'en-US';
                            const voices = window.speechSynthesis.getVoices();
                            const enVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Premium')))
                                         || voices.find(v => v.lang.startsWith('en'));
                            if (enVoice) utterance.voice = enVoice;
                            window.speechSynthesis.speak(utterance);
                          }}
                          className="p-1 hover:bg-stone-200 rounded-full text-stone-400 hover:text-emerald-600 transition-colors"
                          title="朗读单词"
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                          {item.partOfSpeech}
                        </span>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full border ${getFreqColor(item.frequency)}`}>
                          {getFreqLabel(item.frequency)}
                        </span>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full border ${
                          item.level === 'CET-4' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                          item.level === 'CET-6' ? 'bg-purple-50 text-purple-600 border-purple-200' :
                          'bg-stone-100 text-stone-600 border-stone-200'
                        }`}>
                          {item.level === 'CET-4' ? '四级' : item.level === 'CET-6' ? '六级' : '其他'}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => toggleSavedWord(item)}
                      className={`p-2 rounded-full transition-colors ${isSaved ? 'bg-indigo-100 text-indigo-600' : 'bg-stone-100 text-stone-400 hover:bg-stone-200 hover:text-stone-600'}`}
                      title={isSaved ? "从生词库移除" : "加入生词库"}
                    >
                      {isSaved ? <BookmarkCheck className="w-5 h-5" /> : <BookmarkPlus className="w-5 h-5" />}
                    </button>
                  </div>
                  
                  <div className="p-5 flex-1 flex flex-col gap-4">
                    <div>
                      <span className="text-xs text-stone-400 block mb-1">中文释义</span>
                      <p className="text-stone-700 font-medium">{item.meaning}</p>
                    </div>
                    
                    {item.otherForms && item.otherForms.length > 0 && (
                      <div>
                        <span className="text-xs text-stone-400 block mb-1">其他形式</span>
                        <div className="flex flex-wrap gap-1">
                          {item.otherForms.map((form, i) => (
                            <span key={i} className="text-xs bg-stone-100 text-stone-600 px-2 py-1 rounded">
                              {form}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {item.exampleSentence && (
                      <div className="mt-auto pt-4">
                        <span className="text-xs text-stone-400 block mb-1">工程造价专业例句</span>
                        <p className="text-sm text-stone-600 bg-stone-50 p-3 rounded-lg border border-stone-100">
                          {item.exampleSentence}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full overflow-hidden bg-stone-100 relative">
      {/* Floating Match Button */}
      {selectedText && showActionPopup && (
        <div
          style={{ left: popupPos.x, top: popupPos.y }}
          className="fixed z-50 flex items-center gap-1 bg-white border border-stone-200 p-1.5 rounded-xl shadow-xl transform -translate-x-1/2 animate-in fade-in zoom-in duration-200"
          onMouseDown={(e) => e.preventDefault()}
        >
          <button
            onMouseDown={handleMatch}
            disabled={!translation || isMatching}
            className="flex items-center gap-2 hover:bg-indigo-50 text-indigo-700 px-3 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isMatching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
            对应
          </button>
          <div className="w-px h-6 bg-stone-200 mx-1"></div>
          <button
            onMouseDown={handleSpeak}
            className="flex items-center gap-2 hover:bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg font-medium transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            朗读
          </button>
        </div>
      )}

      {/* Left 2/3: Blackboard */}
      <div className="w-2/3 h-full p-6 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-stone-800 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-emerald-600" />
              课文黑板
            </h2>
            <div className="flex items-center bg-white rounded-lg p-1 border border-stone-200 shadow-sm">
              <button
                onClick={() => setEnglishFontSize(prev => Math.max(14, prev - 2))}
                className="p-1 hover:bg-stone-100 rounded text-stone-500 hover:text-stone-800 transition-colors"
                title="缩小字号"
              >
                <Type className="w-4 h-4" />
              </button>
              <span className="text-xs font-medium text-stone-500 px-2 w-8 text-center">{englishFontSize}</span>
              <button
                onClick={() => setEnglishFontSize(prev => Math.min(32, prev + 2))}
                className="p-1 hover:bg-stone-100 rounded text-stone-500 hover:text-stone-800 transition-colors"
                title="放大字号"
              >
                <Type className="w-5 h-5" />
              </button>
            </div>
            <button
              onClick={() => setIsRollCallOpen(true)}
              className="flex items-center gap-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-4 py-1.5 rounded-lg font-medium transition-colors text-sm"
            >
              <Users className="w-4 h-4" />
              课堂点名
            </button>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={(isTranslating || isExtractingVocab) || !text.trim()}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {isTranslating || isExtractingVocab ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                分析中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                开始解析
              </>
            )}
          </button>
        </div>
        
        <div className="flex-1 relative rounded-2xl overflow-hidden shadow-xl border-8 border-stone-800 bg-[#1a362b] flex flex-col">
          {/* Blackboard texture/styling */}
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
          
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onMouseUp={handleMouseUp}
            onMouseDown={handleMouseDown}
            placeholder="在此输入英文课文..."
            className="flex-1 w-full bg-transparent text-stone-100 p-8 leading-relaxed resize-none focus:outline-none font-serif placeholder:text-stone-400/50"
            style={{ fontSize: `${englishFontSize}px` }}
            spellCheck={false}
          />

          {/* Bottom Left Model Selector */}
          <div className="p-4 bg-black/20 backdrop-blur-sm border-t border-white/10 flex items-center">
            <ModelSelector selectedModel={selectedModel} onSelectModel={onSelectModel} position="bottom-left" />
          </div>
        </div>
      </div>

      {/* Right 1/3: Analysis Results */}
      <div className="w-1/3 h-full border-l border-stone-200 bg-white flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.02)]">
        {/* Top Half: Translation */}
        <div className="h-1/2 p-6 flex flex-col border-b border-stone-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
              <Languages className="w-5 h-5 text-indigo-500" />
              课文翻译
            </h3>
            <div className="flex items-center bg-white rounded-lg p-1 border border-stone-200 shadow-sm">
              <button
                onClick={() => setChineseFontSize(prev => Math.max(14, prev - 2))}
                className="p-1 hover:bg-stone-100 rounded text-stone-500 hover:text-stone-800 transition-colors"
                title="缩小字号"
              >
                <Type className="w-4 h-4" />
              </button>
              <span className="text-xs font-medium text-stone-500 px-2 w-8 text-center">{chineseFontSize}</span>
              <button
                onClick={() => setChineseFontSize(prev => Math.min(32, prev + 2))}
                className="p-1 hover:bg-stone-100 rounded text-stone-500 hover:text-stone-800 transition-colors"
                title="放大字号"
              >
                <Type className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {error ? (
              <div className="text-red-500 text-sm p-4 bg-red-50 rounded-lg">{error}</div>
            ) : translation || translationReasoning ? (
              <div className="flex flex-col gap-4">
                {translationReasoning && (
                  <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-sm text-stone-500 font-mono">
                    <div className="flex items-center gap-2 mb-2 text-stone-400 font-bold">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      思考过程
                    </div>
                    <div className="whitespace-pre-wrap">{translationReasoning}</div>
                  </div>
                )}
                {translation && (
                  <p 
                    className="text-stone-700 leading-relaxed font-serif whitespace-pre-wrap"
                    style={{ fontSize: `${chineseFontSize}px` }}
                  >
                    {renderTranslation()}
                  </p>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-stone-400 text-sm italic">
                输入课文并点击解析以获取翻译
              </div>
            )}
          </div>
        </div>

        {/* Bottom Half: Vocabulary */}
        <div className="h-1/2 p-6 flex flex-col bg-stone-50/50">
          <h3 
            onDoubleClick={() => {
              if (vocabulary.length > 0) setIsVocabExpanded(true);
            }}
            className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2 cursor-pointer hover:text-indigo-600 transition-colors select-none"
            title="双击展开词汇卡片"
          >
            <Sparkles className="w-5 h-5 text-amber-500" />
            四六级高频词汇
          </h3>
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {vocabulary && vocabulary.length > 0 ? (
              <div className="space-y-3">
                {vocabulary.map((item, index) => (
                  <div 
                    key={index} 
                    onClick={() => setExpandedWord(expandedWord === item.word ? null : item.word)}
                    className="bg-white p-4 rounded-xl shadow-sm border border-stone-100 hover:border-emerald-200 transition-all cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg text-stone-800">{item.word}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.speechSynthesis.cancel();
                            const utterance = new SpeechSynthesisUtterance(item.word);
                            utterance.lang = 'en-US';
                            const voices = window.speechSynthesis.getVoices();
                            const enVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Premium')))
                                         || voices.find(v => v.lang.startsWith('en'));
                            if (enVoice) utterance.voice = enVoice;
                            window.speechSynthesis.speak(utterance);
                          }}
                          className="p-1 hover:bg-stone-100 rounded-full text-stone-400 hover:text-emerald-600 transition-colors"
                          title="朗读单词"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                          {item.partOfSpeech}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full border ${getFreqColor(item.frequency)}`}>
                          {getFreqLabel(item.frequency)}
                        </span>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full border ${
                          item.level === 'CET-4' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                          item.level === 'CET-6' ? 'bg-purple-50 text-purple-600 border-purple-200' :
                          'bg-stone-100 text-stone-600 border-stone-200'
                        }`}>
                          {item.level === 'CET-4' ? '四级' : item.level === 'CET-6' ? '六级' : '其他'}
                        </span>
                      </div>
                    </div>
                    <p className="text-stone-600 text-sm">{item.meaning}</p>
                    
                    {expandedWord === item.word && (
                      <div className="mt-4 pt-4 border-t border-stone-100 space-y-3 animate-in fade-in slide-in-from-top-2">
                        {item.otherForms && item.otherForms.length > 0 && (
                          <div>
                            <span className="text-xs text-stone-400 block mb-1">其他形式</span>
                            <div className="flex flex-wrap gap-1">
                              {item.otherForms.map((form, i) => (
                                <span key={i} className="text-xs bg-stone-100 text-stone-600 px-2 py-1 rounded">
                                  {form}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {item.exampleSentence && (
                          <div>
                            <span className="text-xs text-stone-400 block mb-1">工程造价专业例句</span>
                            <p className="text-sm text-stone-700 bg-stone-50 p-3 rounded-lg border border-stone-100">
                              {item.exampleSentence}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : isExtractingVocab ? (
              <div className="h-full flex flex-col items-center justify-center text-stone-400 text-sm italic gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                正在提取高频词汇...
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-stone-400 text-sm italic">
                解析后将在此显示高频词汇
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
