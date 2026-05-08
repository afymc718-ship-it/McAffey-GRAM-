import React from 'react';
import { motion } from 'motion/react';
import { Flame, Star, Brain, History, BookOpen, ChevronRight, Bookmark } from 'lucide-react';
import { Memory, Streak } from '../types';

interface DashboardProps {
  streak: Streak;
  memories: Memory[];
  onSelectMemory: (memory: Memory) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ streak, memories, onSelectMemory }) => {
  return (
    <div className="flex flex-col h-full bg-[#FFFBEB] overflow-y-auto">
      {/* Header with Streak */}
      <header className="h-24 bg-white border-b-4 border-yellow-200 flex items-center px-8 justify-between shrink-0">
        <div className="flex gap-8 items-center">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🔥</span>
            <span className="font-black text-2xl text-slate-800 tracking-tight">{streak.current} Day Streak!</span>
          </div>
          <div className="hidden md:block h-10 w-[3px] bg-yellow-200 rounded-full"></div>
          <div className="hidden md:flex items-center gap-2 text-slate-600">
            <span className="font-black text-sm uppercase tracking-wider">Goal:</span>
            <span className="bg-yellow-400 border-2 border-yellow-500 px-3 py-1 rounded-full text-xs font-black text-slate-900 uppercase">
              Keep it up!
            </span>
          </div>
        </div>
        <button 
          className="bg-green-400 hover:bg-green-500 px-6 py-2 rounded-2xl border-b-4 border-green-600 text-white font-black transition-all active:border-b-0 active:translate-y-[2px] shadow-sm"
        >
          New Quest +
        </button>
      </header>

      {/* Main Stats Grid */}
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white border-4 border-indigo-100 p-6 rounded-[32px] shadow-sm transform -rotate-1">
            <h3 className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-4">Memory Bank</h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500 border-2 border-indigo-100">
                <Brain size={24} />
              </div>
              <div>
                <p className="text-4xl font-black text-slate-800 leading-none">{memories.length}</p>
                <p className="text-xs font-bold text-slate-400 uppercase mt-1">Learned Concepts</p>
              </div>
            </div>
          </div>

          <div className="bg-white border-4 border-pink-100 p-6 rounded-[32px] shadow-sm transform rotate-1">
            <h3 className="text-xs font-black text-pink-500 uppercase tracking-widest mb-4">Best Performance</h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center text-pink-500 border-2 border-pink-100">
                <History size={24} />
              </div>
              <div>
                <p className="text-4xl font-black text-slate-800 leading-none">{streak.best}</p>
                <p className="text-xs font-bold text-slate-400 uppercase mt-1">Classic Streak</p>
              </div>
            </div>
          </div>
        </div>

        {/* Memories Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Your Brain Palace</h2>
            <button className="text-sm font-black text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-xl transition-colors">
              VIEW ARCHIVE →
            </button>
          </div>

          {memories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center bg-white border-4 border-dashed border-slate-200 rounded-[40px]">
              <span className="text-5xl mb-4">🧠</span>
              <p className="text-slate-400 font-bold max-w-xs text-lg">
                Concepts you learn in chat will appear here as permanent memories!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {memories.map((memory, i) => (
                <motion.div
                  key={memory.id}
                  whileHover={{ y: -6, rotate: i % 2 === 0 ? 1 : -1 }}
                  onClick={() => onSelectMemory(memory)}
                  className={`p-6 bg-white border-4 rounded-3xl shadow-md transition-all cursor-pointer flex flex-col min-h-[200px] ${
                    i % 3 === 0 ? 'border-indigo-100' :
                    i % 3 === 1 ? 'border-emerald-100' : 'border-amber-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      memory.type === 'concept' ? 'bg-indigo-50 text-indigo-500' : 
                      memory.type === 'fact' ? 'bg-emerald-50 text-emerald-500' : 'bg-amber-50 text-amber-500'
                    }`}>
                      <BookOpen size={20} />
                    </div>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">
                      {new Date(memory.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <h3 className="font-black text-slate-800 text-lg mb-2 line-clamp-1">{memory.title}</h3>
                  <p className="text-sm font-semibold text-slate-500 line-clamp-3 leading-relaxed mb-4 flex-1">
                    {memory.content}
                  </p>
                  
                  <div className="flex items-center text-xs font-black text-indigo-500 uppercase tracking-widest pt-4 border-t-2 border-slate-50">
                    Review Now
                    <ChevronRight size={14} className="ml-1" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
