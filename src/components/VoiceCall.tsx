import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Loader2, Phone, PhoneOff } from 'lucide-react';
import { streamVoiceChat } from '../services/deepseek';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface VoiceCallProps {
  selectedModel: string;
}

export default function VoiceCall({ selectedModel }: VoiceCallProps) {
  const [isCalling, setIsCalling] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'system', content: '你是一个友好的英语口语练习伙伴。请用简短、自然的英语与我对话，帮助我练习口语。' }
  ]);
  
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis>(window.speechSynthesis);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    // Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US'; // Default to English for speaking practice

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        // If we have a final transcript, process it
        if (transcript.trim()) {
          handleUserMessage(transcript);
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthesisRef.current) {
        synthesisRef.current.cancel();
      }
    };
  }, [transcript]);

  const startCall = () => {
    setIsCalling(true);
    // Optionally start with a greeting
    const greeting = "Hello! I'm ready to practice English with you. What would you like to talk about?";
    speak(greeting);
    setMessages(prev => [...prev, { role: 'assistant', content: greeting }]);
  };

  const endCall = () => {
    setIsCalling(false);
    setIsListening(false);
    setIsProcessing(false);
    setTranscript('');
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (synthesisRef.current) {
      synthesisRef.current.cancel();
    }
    setMessages([{ role: 'system', content: '你是一个友好的英语口语练习伙伴。请用简短、自然的英语与我对话，帮助我练习口语。' }]);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setTranscript('');
      // Stop any current speech before listening
      if (synthesisRef.current) {
        synthesisRef.current.cancel();
      }
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error("Could not start recognition", e);
      }
    }
  };

  const handleUserMessage = async (text: string) => {
    if (!text.trim()) return;
    
    const newMessages = [...messages, { role: 'user' as const, content: text }];
    setMessages(newMessages);
    setTranscript('');
    setIsProcessing(true);

    let fullResponse = '';
    
    try {
      await streamVoiceChat(newMessages, (contentChunk) => {
        fullResponse += contentChunk;
      });
      
      setMessages([...newMessages, { role: 'assistant', content: fullResponse }]);
      speak(fullResponse);
    } catch (error) {
      console.error("Error calling model:", error);
      const errorMsg = "Sorry, I had trouble understanding that. Could you please repeat?";
      setMessages([...newMessages, { role: 'assistant', content: errorMsg }]);
      speak(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  const speak = (text: string) => {
    if (!synthesisRef.current) return;
    
    synthesisRef.current.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    
    const voices = synthesisRef.current.getVoices();
    const enVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Premium')))
                 || voices.find(v => v.lang.startsWith('en'));
    
    if (enVoice) {
      utterance.voice = enVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      // Automatically start listening again after speaking
      if (isCalling && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.error("Could not auto-start recognition", e);
        }
      }
    };
    utterance.onerror = () => setIsSpeaking(false);

    currentUtteranceRef.current = utterance;
    synthesisRef.current.speak(utterance);
  };

  return (
    <div className="h-full flex flex-col bg-stone-50">
      <div className="p-6 border-b border-stone-200 bg-white flex items-center justify-between">
        <h2 className="text-2xl font-bold text-stone-800 flex items-center gap-2">
          <Phone className="w-6 h-6 text-emerald-600" />
          语音通话
        </h2>
        <div className="text-sm text-stone-500">
          当前模型: {selectedModel}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden">
        {/* Animated background circles when active */}
        {isCalling && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className={`absolute w-64 h-64 rounded-full bg-emerald-100/50 transition-transform duration-1000 ${isSpeaking || isListening ? 'scale-150 opacity-0 animate-ping' : 'scale-100 opacity-100'}`}></div>
            <div className={`absolute w-48 h-48 rounded-full bg-emerald-200/50 transition-transform duration-700 ${isSpeaking || isListening ? 'scale-125 opacity-0 animate-ping' : 'scale-100 opacity-100'}`} style={{ animationDelay: '0.2s' }}></div>
          </div>
        )}

        <div className="z-10 flex flex-col items-center max-w-2xl w-full">
          {!isCalling ? (
            <div className="text-center space-y-8">
              <div className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Mic className="w-16 h-16 text-emerald-600" />
              </div>
              <h3 className="text-2xl font-medium text-stone-800">准备好练习英语口语了吗？</h3>
              <p className="text-stone-500 max-w-md mx-auto">
                点击下方按钮开始语音通话。AI 助手将用英语与您进行自然对话，帮助您提升口语能力。
              </p>
              <button
                onClick={startCall}
                className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-medium text-lg shadow-lg shadow-emerald-600/20 transition-all hover:scale-105 flex items-center gap-3 mx-auto"
              >
                <Phone className="w-6 h-6" />
                开始通话
              </button>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center space-y-12">
              {/* Status Indicator */}
              <div className="flex flex-col items-center space-y-4">
                <div className={`w-32 h-32 rounded-full flex items-center justify-center shadow-xl transition-colors duration-300 ${
                  isSpeaking ? 'bg-indigo-100 text-indigo-600' :
                  isListening ? 'bg-emerald-100 text-emerald-600' :
                  isProcessing ? 'bg-amber-100 text-amber-600' :
                  'bg-stone-100 text-stone-400'
                }`}>
                  {isSpeaking ? <Volume2 className="w-16 h-16 animate-pulse" /> :
                   isListening ? <Mic className="w-16 h-16 animate-bounce" /> :
                   isProcessing ? <Loader2 className="w-16 h-16 animate-spin" /> :
                   <MicOff className="w-16 h-16" />}
                </div>
                <div className="text-lg font-medium text-stone-600">
                  {isSpeaking ? 'AI 正在说话...' :
                   isListening ? '请说话...' :
                   isProcessing ? 'AI 正在思考...' :
                   '等待中'}
                </div>
              </div>

              {/* Transcript Display */}
              <div className="w-full max-w-lg h-32 bg-white rounded-2xl shadow-sm border border-stone-100 p-6 flex items-center justify-center text-center overflow-hidden">
                <p className="text-lg text-stone-700 font-medium line-clamp-3">
                  {transcript || (messages.length > 1 ? messages[messages.length - 1].content : '...')}
                </p>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-6">
                <button
                  onClick={toggleListening}
                  disabled={isProcessing || isSpeaking}
                  className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                    isListening 
                      ? 'bg-stone-200 text-stone-600 hover:bg-stone-300' 
                      : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'
                  } ${(isProcessing || isSpeaking) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  title={isListening ? "停止录音" : "开始录音"}
                >
                  {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
                </button>

                <button
                  onClick={endCall}
                  className="w-16 h-16 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-500/20 transition-all hover:scale-105"
                  title="挂断"
                >
                  <PhoneOff className="w-8 h-8" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
