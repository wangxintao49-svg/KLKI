import React, { useState, useRef, useEffect } from 'react';
import { streamChatWithAssistant } from '../services/deepseek';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import Markdown from 'react-markdown';
import ModelSelector from './ModelSelector';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  reasoning?: string;
}

interface AIAssistantProps {
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  selectedModel: string;
  onSelectModel: (model: string) => void;
}

export default function AIAssistant({ messages, setMessages, selectedModel, onSelectModel }: AIAssistantProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const greeting: Message = {
      id: Date.now().toString(),
      role: 'assistant',
      content: `光哥你好！我是 **${selectedModel}**，很高兴为您服务！今天有什么我可以帮您的吗？无论是探讨技术、解答疑惑还是天马行空的闲聊，我都随时准备着为您提供最优质的解答！`
    };
    setMessages(prev => [...prev, greeting]);
  }, [selectedModel, setMessages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const assistantMessageId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: assistantMessageId, role: 'assistant', content: '', reasoning: '' }]);

    try {
      // Prepare messages for API
      const apiMessages = messages.map(m => ({
        role: m.role,
        content: m.content
      })).concat({ role: 'user', content: userMessage.content });

      await streamChatWithAssistant(apiMessages, (contentChunk, reasoningChunk) => {
        setMessages(prev => prev.map(msg => {
          if (msg.id === assistantMessageId) {
            return {
              ...msg,
              content: msg.content + contentChunk,
              reasoning: (msg.reasoning || '') + reasoningChunk
            };
          }
          return msg;
        }));
      });
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '抱歉，我遇到了一些问题，请稍后再试。'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-stone-200 p-4 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-stone-800 flex items-center gap-2">
              AI 助教
              <Sparkles className="w-4 h-4 text-amber-500" />
            </h2>
            <p className="text-sm text-stone-500">智能全能助手</p>
          </div>
        </div>
        <ModelSelector selectedModel={selectedModel} onSelectModel={onSelectModel} position="top-right" />
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-4 max-w-4xl ${
              msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === 'user'
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-indigo-100 text-indigo-600'
              }`}
            >
              {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            <div
              className={`p-4 rounded-2xl shadow-sm ${
                msg.role === 'user'
                  ? 'bg-emerald-600 text-white rounded-tr-none'
                  : 'bg-white text-stone-800 border border-stone-100 rounded-tl-none'
              }`}
            >
              {msg.reasoning && (
                <div className="mb-3 p-3 bg-stone-50 rounded-lg border border-stone-100 text-sm text-stone-500 font-mono">
                  <div className="flex items-center gap-2 mb-1 text-stone-400 font-bold">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    思考过程
                  </div>
                  <div className="whitespace-pre-wrap">{msg.reasoning}</div>
                </div>
              )}
              <div className={`prose prose-sm max-w-none ${msg.role === 'user' ? 'prose-invert' : ''}`}>
                <Markdown>{msg.content}</Markdown>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4 max-w-3xl mr-auto">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="p-4 bg-white border border-stone-100 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
              <span className="text-stone-500 text-sm">正在思考...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-stone-200 p-4">
        <div className="max-w-4xl mx-auto relative flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入你的问题，按 Enter 发送，Shift + Enter 换行..."
            className="w-full max-h-32 min-h-[56px] bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 pr-12 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent custom-scrollbar"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 bottom-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
