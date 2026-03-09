import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users, Play, Volume2 } from 'lucide-react';

const STUDENTS = [
  "卢雅轩", "温佳翼", "刘宇婷", "李梦辰", "李俏怡", "原若琪", "王玲珍", "杨诗柯", 
  "余佳瑶", "常子卓", "武永霞", "冯小瑞", "侯枝彤", "王子璇", "车凌娟", "李晓萌", 
  "刘怡彤", "鹿熙宝娜", "袁家瑞", "卢靖予", "高鹏凯", "代晋伟", "吕骏杰", "黄宇轩", 
  "张浩奇", "蒲金昊辰", "陈智鑫", "王新涛", "彭柏", "段瑞祥", "刘文字", "姜成", 
  "范家旗", "吕浩成", "李树安", "李俊杰"
];

interface Props {
  onClose: () => void;
}

export default function RollCall({ onClose }: Props) {
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleRollCall = () => {
    if (isRolling) return;
    
    setIsRolling(true);
    setSelectedStudent(null);
    window.speechSynthesis.cancel();

    let rolls = 0;
    const maxRolls = 20;
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * STUDENTS.length);
      setSelectedStudent(STUDENTS[randomIndex]);
      rolls++;

      if (rolls >= maxRolls) {
        clearInterval(interval);
        setIsRolling(false);
        
        const finalStudent = STUDENTS[randomIndex];
        setSelectedStudent(finalStudent);
        
        // Announce the student
        const utterance = new SpeechSynthesisUtterance(`${finalStudent}同学，请起立`);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.85; // Slightly slower for clarity and emotion
        utterance.pitch = 1.05; // Slightly higher pitch for energy
        
        const voices = window.speechSynthesis.getVoices();
        // Try to find a natural sounding Chinese voice
        const zhVoice = voices.find(v => v.lang === 'zh-CN' && (v.name.includes('Xiaoxiao') || v.name.includes('Natural') || v.name.includes('Google'))) 
                     || voices.find(v => v.lang === 'zh-CN')
                     || voices.find(v => v.lang.startsWith('zh'));
        if (zhVoice) {
          utterance.voice = zhVoice;
        }

        window.speechSynthesis.speak(utterance);
      }
    }, 100);
  };

  return (
    <div className="absolute inset-0 z-50 bg-stone-50 flex flex-col animate-in fade-in duration-200">
      <div className="bg-white border-b border-stone-200 p-4 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">返回课文解析</span>
          </button>
          <h2 className="text-xl font-bold text-stone-800 flex items-center gap-2 border-l border-stone-200 pl-4">
            <Users className="w-5 h-5 text-indigo-500" />
            课堂随机点名
          </h2>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="bg-white p-12 rounded-3xl shadow-xl border border-stone-100 flex flex-col items-center gap-8 max-w-2xl w-full text-center">
          
          <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
            <Volume2 className="w-12 h-12 text-indigo-500" />
          </div>

          <div className="h-32 flex items-center justify-center">
            {selectedStudent ? (
              <h1 className={`text-6xl font-black tracking-widest transition-colors duration-200 ${isRolling ? 'text-stone-400' : 'text-indigo-600 scale-110 transform transition-transform'}`}>
                {selectedStudent}
              </h1>
            ) : (
              <h1 className="text-4xl font-bold text-stone-300 tracking-widest">
                等待抽取...
              </h1>
            )}
          </div>

          <button
            onClick={handleRollCall}
            disabled={isRolling}
            className="mt-8 flex items-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-5 rounded-2xl font-bold text-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-indigo-200"
          >
            <Play className={`w-6 h-6 ${isRolling ? 'animate-pulse' : ''}`} />
            {isRolling ? '正在抽取...' : '开始抽取'}
          </button>
        </div>
      </div>
    </div>
  );
}
