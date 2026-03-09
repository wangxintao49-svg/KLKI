import React, { useState } from 'react';
import { Book, CheckSquare, Square, Play, Target, Plus, BookOpen, FileText, ChevronRight, ChevronDown, Trash2, Edit2 } from 'lucide-react';

export interface Unit {
  id: string;
  name: string;
  texts: { id: string; remark: string; paragraphs: string[] }[];
  exercises: { id: string; remark: string; content: string }[];
}

const INITIAL_UNITS: Unit[] = [
  {
    id: 'unit-1',
    name: '第一单元',
    texts: [
      {
        id: 'text-1',
        remark: 'Section 1',
        paragraphs: [
          "If I am the only parent who still corrects his child’s English, then perhaps my son is right. To him, I am a tedious oddity: a father he is obliged to listen to and a man absorbed in the rules of grammar, which my son seems allergic to.",
          "I think I got serious about this only recently when I ran into one of my former students, fresh from an excursion to Europe. “How was it?” I asked, full of earnest anticipation.",
          "She nodded three or four times, searched the heavens for the right words, and then exclaimed, “It was, like, whoa!”",
          "And that was it. The civilization of Greece and the glory of Roman architecture were captured in a condensed non-statement. My student’s “whoa!” was exceeded only by my distress.",
          "In the United States, there are many different stories about the downturn in the proper use of English. Surely, students should be able to distinguish between their, there and they’re or the distinctive difference between complimentary and complementary. However, they unfairly bear the bulk of the criticism for these knowledge deficits just because there is a public opinion that they should know better.",
          "Students are not dumb, but they are being misled. For example, signs in grocery stores point them to the stationary, even though the actual stationery items – pads, albums, and notebooks – are not nailed down. Friends and loved ones often proclaim they’ve just ate when, in fact, they’ve just eaten. Therefore, it doesn’t make any sense to criticize our students.",
          "(注：原页此段被部分遮挡，根据上下文补全核心内容) Since grammar is key, I try to teach young students delicately, step by step. One day I was driving out on our trip, he said, “It’s flying.” I asked, “My son, what’s wrong? Did I get lost.” “Great use of incorrect. Therefore, it’s unsteady.”",
          "(注：原页此段被部分遮挡，根据上下文补全核心内容) Curious about the adverb was... you something me what a words; for the verb be...",
          "He became... we listed out of his words h... led to a discussion of nouns, adjectives, and articles. Within the span of a 10-minute drive, he had learned to recognize the major parts of speech from scratch: verbs, adverbs, nouns, and adjectives. It was painless learning and great fun!",
          "Perhaps, language should be looked upon as a road map and a valuable possession. Learners should often study the road map (check grammar) and tune up the car engine (adjust vocabulary). Learning grammar and a good vocabulary is just like driving with a road map in a well-conditioned car.",
          "The road map provides guidance on your trip, but it won’t tell you exactly what trees or flowers you will see, what kind of people you will encounter, or what types of feelings you will experience on your journey. Here, the vocabulary makes the journey’s true colors come alive! A good vocabulary enables you to enjoy whatever you see as you drive along. Equipped with grammar and a good vocabulary, you have flexibility and excellent control. While the road map guides your journey to your destination, an excellent vehicle helps you to fully enjoy all of the sights, sounds, and experiences along the way.",
          "Effective, precise, and beneficial communication depends upon grammar and a good vocabulary, the two essential assets in learning a language, but unfortunately, they are not fully taught in schools.",
          "Just this morning, my son and I were eating breakfast when I attempted to add milk to my tea. “Dad,” he said, “if I were you, I wouldn’t do that. It’s sour.”",
          "“Oh my!” I said, swelling with pride toward my son. “That’s a grammatically perfect sentence. You used were instead of was.”",
          "“I know, I know,” he said with a long agreeable sigh. “It’s the subjunctive mood.”",
          "I was, like, whoa!"
        ]
      }
    ],
    exercises: [
      {
        id: 'ex-1',
        remark: '第一题',
        content: `题目要求

Words in use
3 Fill in the blanks with the words given below. Change the form where necessary. Each word can be used only once.

选项词

adequately, adjust, asset, competent, condense, deficit, distinguish, exceed, precise, proficiency

题目

1. The guest speaker decided to ________ his speech in order to leave enough time for his audience to ask questions.

2. According to the media, China’s wind power capacity has ________ the previous level considerably.

3. Researchers conducted a set of psychological tests to determine the negative consequences of a sleep ________.

4. In addition to a sense of sight, bees also have an unusual sense of smell, so they can ________ more than 10 similar flower odors.

5. Moving forward even in the face of great difficulties has become the most important ________ in my life and career.

6. The lawyer proclaimed that they couldn’t jump to conclusions because acceptable conclusions must be ________ supported by evidence.

7. To help the employees become more communicative, the company offered several workshops to those who were not ________ in social interactions.

8. Some parents try to help solve the problems that their sons and daughters have in ________ to their college life.

9. China’s series of ________ have proved to be effective for economic recovery despite difficulties.

10. The Italian businessman spoke Chinese and demonstrated his ________ at the World Expo in Shanghai.`
      }
    ]
  }
];

interface TextbookProps {
  onNavigateToAnalysis: (text: string) => void;
  onNavigateToExercise: (text: string) => void;
}

export default function Textbook({ onNavigateToAnalysis, onNavigateToExercise }: TextbookProps) {
  const [units, setUnits] = useState<Unit[]>(INITIAL_UNITS);
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({ 'unit-1': true });
  const [collapsedItems, setCollapsedItems] = useState<Set<string>>(new Set());
  const [selectedParagraphs, setSelectedParagraphs] = useState<Set<string>>(new Set());
  const [selectedExercises, setSelectedExercises] = useState<Set<string>>(new Set());
  const [popupPos, setPopupPos] = useState({ x: 0, y: 0 });
  const [showPopup, setShowPopup] = useState(false);

  // Add state for adding new content
  const [addingTextToUnit, setAddingTextToUnit] = useState<string | null>(null);
  const [newTextRemark, setNewTextRemark] = useState('');
  const [newTextContent, setNewTextContent] = useState('');

  const [addingExerciseToUnit, setAddingExerciseToUnit] = useState<string | null>(null);
  const [newExerciseRemark, setNewExerciseRemark] = useState('');
  const [newExerciseContent, setNewExerciseContent] = useState('');

  // Edit state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editRemark, setEditRemark] = useState('');
  const [editContent, setEditContent] = useState('');

  const toggleUnit = (id: string) => {
    setExpandedUnits(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleItem = (id: string) => {
    const newSet = new Set(collapsedItems);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setCollapsedItems(newSet);
  };

  const handleParagraphSelect = (e: React.MouseEvent, paragraphId: string) => {
    const newSet = new Set(selectedParagraphs);
    if (newSet.has(paragraphId)) {
      newSet.delete(paragraphId);
    } else {
      newSet.add(paragraphId);
    }
    setSelectedParagraphs(newSet);
    
    if (newSet.size > 0) {
      setPopupPos({ x: e.clientX, y: e.clientY - 40 });
      setShowPopup(true);
    } else {
      setShowPopup(false);
    }
  };

  const handleExerciseSelect = (e: React.MouseEvent, exerciseId: string) => {
    const newSet = new Set(selectedExercises);
    if (newSet.has(exerciseId)) {
      newSet.delete(exerciseId);
    } else {
      newSet.add(exerciseId);
    }
    setSelectedExercises(newSet);
    
    if (newSet.size > 0) {
      setPopupPos({ x: e.clientX, y: e.clientY - 40 });
      setShowPopup(true);
    } else {
      setShowPopup(false);
    }
  };

  const handleGoToAnalysis = () => {
    // Collect all selected paragraphs
    const selectedTextParts: string[] = [];
    units.forEach(unit => {
      unit.texts.forEach(text => {
        text.paragraphs.forEach((p, index) => {
          const pId = `${text.id}-p-${index}`;
          if (selectedParagraphs.has(pId)) {
            selectedTextParts.push(p);
          }
        });
      });
    });
    
    if (selectedTextParts.length > 0) {
      onNavigateToAnalysis(selectedTextParts.join('\n\n'));
      setSelectedParagraphs(new Set());
      setShowPopup(false);
    }
  };

  const handleGoToExercise = () => {
    // Collect all selected exercises
    const selectedExParts: string[] = [];
    units.forEach(unit => {
      unit.exercises.forEach(ex => {
        if (selectedExercises.has(ex.id)) {
          selectedExParts.push(ex.content);
        }
      });
    });
    
    if (selectedExParts.length > 0) {
      onNavigateToExercise(selectedExParts.join('\n\n---\n\n'));
      setSelectedExercises(new Set());
      setShowPopup(false);
    }
  };

  const handleAddUnit = () => {
    const newId = `unit-${Date.now()}`;
    setUnits([...units, { id: newId, name: `第${units.length + 1}单元`, texts: [], exercises: [] }]);
    setExpandedUnits(prev => ({ ...prev, [newId]: true }));
  };

  const handleRenameUnit = (unitId: string, newName: string) => {
    setUnits(prev => prev.map(u => u.id === unitId ? { ...u, name: newName } : u));
  };

  const handleSaveNewText = (unitId: string) => {
    if (!newTextRemark.trim() || !newTextContent.trim()) return;
    
    const paragraphs = newTextContent.split('\n').filter(p => p.trim() !== '');
    
    setUnits(prev => prev.map(u => {
      if (u.id === unitId) {
        return {
          ...u,
          texts: [...u.texts, { id: `text-${Date.now()}`, remark: newTextRemark, paragraphs }]
        };
      }
      return u;
    }));
    
    setAddingTextToUnit(null);
    setNewTextRemark('');
    setNewTextContent('');
  };

  const handleSaveNewExercise = (unitId: string) => {
    if (!newExerciseRemark.trim() || !newExerciseContent.trim()) return;
    
    setUnits(prev => prev.map(u => {
      if (u.id === unitId) {
        return {
          ...u,
          exercises: [...u.exercises, { id: `ex-${Date.now()}`, remark: newExerciseRemark, content: newExerciseContent }]
        };
      }
      return u;
    }));
    
    setAddingExerciseToUnit(null);
    setNewExerciseRemark('');
    setNewExerciseContent('');
  };

  const handleDeleteUnit = (e: React.MouseEvent, unitId: string) => {
    e.stopPropagation();
    setUnits(prev => prev.filter(u => u.id !== unitId));
  };

  const handleEditClick = (id: string, remark: string, content: string | string[]) => {
    setEditingItemId(id);
    setEditRemark(remark);
    setEditContent(Array.isArray(content) ? content.join('\n') : content);
  };

  const handleSaveEdit = (unitId: string, itemId: string, type: 'text' | 'exercise') => {
    setUnits(prev => prev.map(u => {
      if (u.id === unitId) {
        if (type === 'text') {
          return {
            ...u,
            texts: u.texts.map(t => t.id === itemId ? { ...t, remark: editRemark, paragraphs: editContent.split('\n').filter(p => p.trim() !== '') } : t)
          };
        } else {
          return {
            ...u,
            exercises: u.exercises.map(e => e.id === itemId ? { ...e, remark: editRemark, content: editContent } : e)
          };
        }
      }
      return u;
    }));
    setEditingItemId(null);
  };

  const handleDeleteItem = (unitId: string, itemId: string, type: 'text' | 'exercise') => {
    setUnits(prev => prev.map(u => {
      if (u.id === unitId) {
        if (type === 'text') {
          return { ...u, texts: u.texts.filter(t => t.id !== itemId) };
        } else {
          return { ...u, exercises: u.exercises.filter(e => e.id !== itemId) };
        }
      }
      return u;
    }));
  };

  return (
    <div className="flex flex-col h-full w-full bg-stone-50 overflow-y-auto relative">
      <div className="p-8 max-w-5xl mx-auto w-full">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-stone-800 flex items-center gap-3">
            <Book className="w-8 h-8 text-emerald-600" />
            教材笔记本
          </h2>
          <button 
            onClick={handleAddUnit}
            className="flex items-center gap-2 bg-white border border-stone-200 text-stone-600 px-4 py-2 rounded-lg hover:bg-stone-100 transition-colors font-medium shadow-sm"
          >
            <Plus className="w-4 h-4" />
            新建单元
          </button>
        </div>

        <div className="space-y-6">
          {units.map(unit => (
            <div key={unit.id} className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              <div 
                onClick={() => toggleUnit(unit.id)}
                className="w-full flex items-center justify-between p-6 bg-stone-50 hover:bg-stone-100 transition-colors border-b border-stone-200 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  {expandedUnits[unit.id] ? <ChevronDown className="w-5 h-5 text-stone-400" /> : <ChevronRight className="w-5 h-5 text-stone-400" />}
                  <input
                    type="text"
                    value={unit.name}
                    onChange={(e) => handleRenameUnit(unit.id, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xl font-bold text-stone-800 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 rounded px-2 py-1"
                  />
                </div>
                <button 
                  onClick={(e) => handleDeleteUnit(e, unit.id)}
                  className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="删除单元"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {expandedUnits[unit.id] && (
                <div className="p-6 space-y-8">
                  {/* Texts Section */}
                  <div>
                    <div className="flex items-center justify-between mb-4 border-b border-stone-100 pb-2">
                      <h4 className="text-lg font-bold text-stone-700 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-500" />
                        课文
                      </h4>
                      <button 
                        onClick={() => setAddingTextToUnit(unit.id)}
                        className="text-sm flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        添加课文
                      </button>
                    </div>
                    
                    {addingTextToUnit === unit.id && (
                      <div className="bg-indigo-50/50 rounded-xl p-6 border border-indigo-100 mb-6 animate-in fade-in slide-in-from-top-2">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1">备注 (如: Section 1)</label>
                            <input 
                              type="text" 
                              value={newTextRemark}
                              onChange={e => setNewTextRemark(e.target.value)}
                              className="w-full px-4 py-2 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                              placeholder="输入课文备注..."
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1">课文内容</label>
                            <textarea 
                              value={newTextContent}
                              onChange={e => setNewTextContent(e.target.value)}
                              className="w-full px-4 py-3 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 min-h-[150px] resize-y"
                              placeholder="粘贴英文课文内容，段落之间用回车分隔..."
                            />
                          </div>
                          <div className="flex justify-end gap-3 pt-2">
                            <button 
                              onClick={() => {
                                setAddingTextToUnit(null);
                                setNewTextRemark('');
                                setNewTextContent('');
                              }}
                              className="px-4 py-2 text-stone-500 hover:bg-stone-100 rounded-lg font-medium transition-colors"
                            >
                              取消
                            </button>
                            <button 
                              onClick={() => handleSaveNewText(unit.id)}
                              disabled={!newTextRemark.trim() || !newTextContent.trim()}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                              保存课文
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    {unit.texts.length === 0 ? (
                      <p className="text-stone-400 text-sm italic">暂无课文</p>
                    ) : (
                      <div className="space-y-6">
                        {unit.texts.map(text => (
                          <div key={text.id} className="bg-stone-50 rounded-xl border border-stone-100 overflow-hidden">
                            {editingItemId === text.id ? (
                              <div className="p-6 space-y-4">
                                <div>
                                  <label className="block text-sm font-medium text-stone-700 mb-1">备注</label>
                                  <input 
                                    type="text" 
                                    value={editRemark}
                                    onChange={e => setEditRemark(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-stone-700 mb-1">课文内容</label>
                                  <textarea 
                                    value={editContent}
                                    onChange={e => setEditContent(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 min-h-[150px] resize-y"
                                  />
                                </div>
                                <div className="flex justify-end gap-3 pt-2">
                                  <button 
                                    onClick={() => setEditingItemId(null)}
                                    className="px-4 py-2 text-stone-500 hover:bg-stone-100 rounded-lg font-medium transition-colors"
                                  >
                                    取消
                                  </button>
                                  <button 
                                    onClick={() => handleSaveEdit(unit.id, text.id, 'text')}
                                    disabled={!editRemark.trim() || !editContent.trim()}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                                  >
                                    保存
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div 
                                  className="flex items-center justify-between p-4 bg-white border-b border-stone-100 cursor-pointer hover:bg-stone-50 transition-colors"
                                  onClick={() => toggleItem(text.id)}
                                >
                                  <div className="flex items-center gap-3">
                                    {collapsedItems.has(text.id) ? <ChevronRight className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
                                    <div className="font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg text-sm">
                                      {text.remark}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); handleEditClick(text.id, text.remark, text.paragraphs); }}
                                      className="p-1.5 text-stone-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                      title="编辑"
                                    >
                                      <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); handleDeleteItem(unit.id, text.id, 'text'); }}
                                      className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                      title="删除"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                                {!collapsedItems.has(text.id) && (
                                  <div className="p-6 space-y-4">
                                    {text.paragraphs.map((p, index) => {
                                      const pId = `${text.id}-p-${index}`;
                                      const isSelected = selectedParagraphs.has(pId);
                                      return (
                                        <div key={pId} className="flex gap-4 group">
                                          <button 
                                            onClick={(e) => handleParagraphSelect(e, pId)}
                                            className="mt-1 shrink-0 text-stone-300 hover:text-indigo-500 transition-colors"
                                          >
                                            {isSelected ? (
                                              <CheckSquare className="w-5 h-5 text-indigo-600" />
                                            ) : (
                                              <Square className="w-5 h-5" />
                                            )}
                                          </button>
                                          <div className="flex gap-2">
                                            <span className="font-bold text-stone-400 select-none">{index + 1}:</span>
                                            <p className={`text-stone-700 leading-relaxed ${isSelected ? 'bg-indigo-50 text-indigo-900 rounded px-1' : ''}`}>
                                              {p}
                                            </p>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Exercises Section */}
                  <div>
                    <div className="flex items-center justify-between mb-4 border-b border-stone-100 pb-2">
                      <h4 className="text-lg font-bold text-stone-700 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-amber-500" />
                        习题
                      </h4>
                      <button 
                        onClick={() => setAddingExerciseToUnit(unit.id)}
                        className="text-sm flex items-center gap-1 text-amber-600 hover:text-amber-700 font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        添加习题
                      </button>
                    </div>

                    {addingExerciseToUnit === unit.id && (
                      <div className="bg-amber-50/50 rounded-xl p-6 border border-amber-100 mb-6 animate-in fade-in slide-in-from-top-2">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1">备注 (如: 第一题)</label>
                            <input 
                              type="text" 
                              value={newExerciseRemark}
                              onChange={e => setNewExerciseRemark(e.target.value)}
                              className="w-full px-4 py-2 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                              placeholder="输入习题备注..."
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1">习题内容</label>
                            <textarea 
                              value={newExerciseContent}
                              onChange={e => setNewExerciseContent(e.target.value)}
                              className="w-full px-4 py-3 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 min-h-[150px] resize-y"
                              placeholder="粘贴习题内容..."
                            />
                          </div>
                          <div className="flex justify-end gap-3 pt-2">
                            <button 
                              onClick={() => {
                                setAddingExerciseToUnit(null);
                                setNewExerciseRemark('');
                                setNewExerciseContent('');
                              }}
                              className="px-4 py-2 text-stone-500 hover:bg-stone-100 rounded-lg font-medium transition-colors"
                            >
                              取消
                            </button>
                            <button 
                              onClick={() => handleSaveNewExercise(unit.id)}
                              disabled={!newExerciseRemark.trim() || !newExerciseContent.trim()}
                              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                              保存习题
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    {unit.exercises.length === 0 ? (
                      <p className="text-stone-400 text-sm italic">暂无习题</p>
                    ) : (
                      <div className="space-y-4">
                        {unit.exercises.map(ex => {
                          const isSelected = selectedExercises.has(ex.id);
                          return (
                            <div key={ex.id} className="bg-stone-50 rounded-xl border border-stone-100 overflow-hidden">
                              {editingItemId === ex.id ? (
                                <div className="p-6 space-y-4">
                                  <div>
                                    <label className="block text-sm font-medium text-stone-700 mb-1">备注</label>
                                    <input 
                                      type="text" 
                                      value={editRemark}
                                      onChange={e => setEditRemark(e.target.value)}
                                      className="w-full px-4 py-2 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium text-stone-700 mb-1">习题内容</label>
                                    <textarea 
                                      value={editContent}
                                      onChange={e => setEditContent(e.target.value)}
                                      className="w-full px-4 py-3 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 min-h-[150px] resize-y"
                                    />
                                  </div>
                                  <div className="flex justify-end gap-3 pt-2">
                                    <button 
                                      onClick={() => setEditingItemId(null)}
                                      className="px-4 py-2 text-stone-500 hover:bg-stone-100 rounded-lg font-medium transition-colors"
                                    >
                                      取消
                                    </button>
                                    <button 
                                      onClick={() => handleSaveEdit(unit.id, ex.id, 'exercise')}
                                      disabled={!editRemark.trim() || !editContent.trim()}
                                      className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                                    >
                                      保存
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div 
                                    className="flex items-center justify-between p-4 bg-white border-b border-stone-100 cursor-pointer hover:bg-stone-50 transition-colors"
                                    onClick={() => toggleItem(ex.id)}
                                  >
                                    <div className="flex items-center gap-3">
                                      {collapsedItems.has(ex.id) ? <ChevronRight className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
                                      <div className="font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-lg text-sm">
                                        {ex.remark}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleEditClick(ex.id, ex.remark, ex.content); }}
                                        className="p-1.5 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                        title="编辑"
                                      >
                                        <Edit2 className="w-4 h-4" />
                                      </button>
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleDeleteItem(unit.id, ex.id, 'exercise'); }}
                                        className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        title="删除"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                  {!collapsedItems.has(ex.id) && (
                                    <div className="p-6 flex gap-4">
                                      <button 
                                        onClick={(e) => handleExerciseSelect(e, ex.id)}
                                        className="mt-1 shrink-0 text-stone-300 hover:text-amber-500 transition-colors"
                                      >
                                        {isSelected ? (
                                          <CheckSquare className="w-5 h-5 text-amber-600" />
                                        ) : (
                                          <Square className="w-5 h-5" />
                                        )}
                                      </button>
                                      <div>
                                        <p className={`text-stone-700 leading-relaxed whitespace-pre-wrap ${isSelected ? 'bg-amber-50 text-amber-900 rounded px-1' : ''}`}>
                                          {ex.content}
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Floating Action Popup */}
      {showPopup && (selectedParagraphs.size > 0 || selectedExercises.size > 0) && (
        <div
          style={{ left: popupPos.x, top: popupPos.y }}
          className="fixed z-50 flex items-center gap-2 bg-white border border-stone-200 p-2 rounded-xl shadow-2xl transform -translate-x-1/2 -translate-y-full animate-in fade-in zoom-in duration-200"
        >
          {selectedParagraphs.size > 0 && (
            <button
              onClick={handleGoToAnalysis}
              className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg font-bold transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              前往课程解析
            </button>
          )}
          {selectedExercises.size > 0 && (
            <button
              onClick={handleGoToExercise}
              className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 px-4 py-2 rounded-lg font-bold transition-colors"
            >
              <Target className="w-4 h-4" />
              前往习题解析
            </button>
          )}
        </div>
      )}
    </div>
  );
}
