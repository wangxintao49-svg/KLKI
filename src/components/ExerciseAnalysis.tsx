import React, { useState, useEffect, useRef } from 'react';
import { streamExerciseAnalysis } from '../services/deepseek';
import { Target, Loader2, BrainCircuit, CheckCircle2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ExerciseAnalysisProps {
  initialText: string;
  triggerAnalysis: boolean;
  onAnalysisComplete: () => void;
}

export default function ExerciseAnalysis({ initialText, triggerAnalysis, onAnalysisComplete }: ExerciseAnalysisProps) {
  const [exerciseText, setExerciseText] = useState(initialText);
  const [analysisResult, setAnalysisResult] = useState('');
  const [reasoningResult, setReasoningResult] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialText) {
      setExerciseText(initialText);
    }
  }, [initialText]);

  useEffect(() => {
    if (triggerAnalysis && exerciseText.trim() && !isAnalyzing) {
      handleAnalyze();
      onAnalysisComplete();
    }
  }, [triggerAnalysis, exerciseText]);

  useEffect(() => {
    if (isAnalyzing) {
      resultEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [analysisResult, reasoningResult, isAnalyzing]);

  const handleAnalyze = async () => {
    if (!exerciseText.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult('');
    setReasoningResult('');

    try {
      await streamExerciseAnalysis(exerciseText, (contentChunk, reasoningChunk) => {
        if (contentChunk) {
          setAnalysisResult(prev => prev + contentChunk);
        }
        if (reasoningChunk) {
          setReasoningResult(prev => prev + reasoningChunk);
        }
      });
    } catch (err) {
      setError('解析失败，请检查网络或稍后重试。');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-stone-100">
      {/* Left Half: Exercise Input */}
      <div className="w-1/2 h-full flex flex-col border-r border-stone-200 bg-white shadow-xl z-10">
        <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-white shrink-0">
          <h2 className="text-2xl font-bold text-stone-800 flex items-center gap-2">
            <Target className="w-6 h-6 text-amber-500" />
            习题内容
          </h2>
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !exerciseText.trim()}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-amber-500/20"
          >
            {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            开始解析
          </button>
        </div>
        
        <div className="flex-1 p-6 overflow-hidden flex flex-col">
          <textarea
            value={exerciseText}
            onChange={(e) => setExerciseText(e.target.value)}
            placeholder="在此输入或粘贴习题内容..."
            className="flex-1 w-full bg-stone-50 border border-stone-200 rounded-2xl p-6 text-lg leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/50 font-serif placeholder:text-stone-400"
            spellCheck={false}
          />
        </div>
      </div>

      {/* Right Half: Analysis Result */}
      <div className="w-1/2 h-full flex flex-col bg-stone-50 relative">
        <div className="p-6 border-b border-stone-200 bg-white/50 backdrop-blur-md flex items-center justify-between shrink-0 sticky top-0 z-10">
          <h2 className="text-2xl font-bold text-stone-800 flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            详细解析
          </h2>
          <div className="text-xs font-medium text-stone-400 bg-stone-100 px-3 py-1 rounded-full border border-stone-200">
            Powered by DeepSeek-R1
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar relative">
          {!analysisResult && !reasoningResult && !isAnalyzing && !error ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-stone-400">
              <BrainCircuit className="w-16 h-16 mb-4 text-stone-300 opacity-50" />
              <p className="text-lg font-medium">点击左侧“开始解析”获取答案与详解</p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-8">
              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100">
                  {error}
                </div>
              )}

              {reasoningResult && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200">
                  <div className="flex items-center gap-2 text-stone-500 mb-4 font-medium border-b border-stone-100 pb-2">
                    <BrainCircuit className="w-5 h-5" />
                    思考过程
                  </div>
                  <div className="text-stone-600 leading-relaxed text-sm font-mono whitespace-pre-wrap">
                    {reasoningResult}
                  </div>
                </div>
              )}

              {analysisResult && (
                <div className="bg-white rounded-2xl p-8 shadow-md border border-stone-200">
                  <div className="prose prose-stone max-w-none prose-headings:text-stone-800 prose-p:text-stone-700 prose-strong:text-amber-700 prose-strong:font-bold">
                    <ReactMarkdown>{analysisResult}</ReactMarkdown>
                  </div>
                </div>
              )}
              <div ref={resultEndRef} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
