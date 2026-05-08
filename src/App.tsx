import React, { useState, useEffect, useCallback } from 'react';
import { Home, MessageCircle, BookOpen, Brain, Settings, Sparkles, Menu, X, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Message, Flashcard, Memory, Streak, UserProfile, Attachment } from './types';
import { chatWithScholar, generateFlashcards, extractMemories } from './lib/gemini';
import { storage } from './lib/storage';
import { Chat } from './components/Chat';
import { Flashcards } from './components/Flashcards';
import { Dashboard } from './components/Dashboard';

type Tab = 'home' | 'chat' | 'flashcards' | 'memories';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [messages, setMessages] = useState<Message[]>([]);
  const [profile, setProfile] = useState<UserProfile>(storage.getProfile());
  const [isTyping, setIsTyping] = useState(false);
  const [isGeneratingCards, setIsGeneratingCards] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Initial data load
    setMessages(storage.getMessages());
    // Update streak on load if they did something today
    const updated = storage.updateStreak();
    setProfile(updated);
  }, []);

  const handleSendMessage = async (content: string, attachments?: Attachment[]) => {
    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      role: 'user',
      content,
      attachments,
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    storage.saveMessages(updatedMessages);
    setIsTyping(true);

    // Update streak state
    const updatedProfile = storage.updateStreak();
    setProfile(updatedProfile);

    try {
      const response = await chatWithScholar(updatedMessages);
      const aiMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        role: 'model',
        content: response || 'Sorry, I couldn\'t process that.',
        timestamp: new Date().toISOString(),
      };
      
      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);
      storage.saveMessages(finalMessages);

      // Periodically extract memories (every 5 messages or so)
      if (finalMessages.length % 5 === 0) {
        const convo = finalMessages.slice(-5).map(m => `${m.role}: ${m.content}`).join('\n');
        const newMemories = await extractMemories(convo);
        if (newMemories.length > 0) {
          newMemories.forEach((m: any) => storage.addMemory(m));
          setProfile(storage.getProfile());
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleGenerateCardsFromChat = async () => {
    if (messages.length < 2) return;
    setIsGeneratingCards(true);
    try {
      const context = messages.slice(-10).map(m => m.content).join('\n');
      const newCards = await generateFlashcards(context);
      if (newCards.length > 0) {
        storage.addFlashcards(newCards);
        setProfile(storage.getProfile());
        setActiveTab('flashcards');
      }
    } catch (error) {
      console.error("Flashcard generation error:", error);
    } finally {
      setIsGeneratingCards(false);
    }
  };

  const handleFlashcardReview = (cardId: string, success: boolean) => {
    // Simple spaced repetition update
    const updatedProfile = { ...profile };
    const cardIndex = updatedProfile.flashcards.findIndex(c => c.id === cardId);
    if (cardIndex !== -1) {
      const card = updatedProfile.flashcards[cardIndex];
      // Sm-2 like logic
      const newEase = Math.max(1.3, card.easeFactor + (success ? 0.1 : -0.2));
      const newInterval = success ? (card.interval === 0 ? 1 : Math.ceil(card.interval * newEase)) : 0;
      
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + newInterval);
      
      updatedProfile.flashcards[cardIndex] = {
        ...card,
        interval: newInterval,
        easeFactor: newEase,
        nextReview: nextDate.toISOString()
      };
      storage.saveProfile(updatedProfile);
      setProfile(updatedProfile);
    }
  };

  const NavItem = ({ icon: Icon, label, tab }: { icon: any, label: string, tab: Tab }) => (
    <button
      onClick={() => {
        setActiveTab(tab);
        setIsSidebarOpen(false);
      }}
      className={`flex items-center gap-3 px-4 py-3 rounded-2xl w-full transition-all duration-200 border-b-4 ${
        activeTab === tab 
          ? 'bg-indigo-500 text-white border-indigo-700 shadow-md transform translate-y-[-2px]' 
          : 'text-slate-600 hover:bg-yellow-100 border-transparent'
      }`}
    >
      <Icon size={20} className={activeTab === tab ? 'animate-bounce' : ''} />
      <span className="font-black tracking-tight">{label}</span>
      {tab === 'home' && profile.streak.current > 0 && (
        <span className="ml-auto">🔥</span>
      )}
    </button>
  );

  return (
    <div className="flex h-screen bg-[#FFFBEB] font-sans text-slate-800 overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b-4 border-yellow-200 z-20 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-500 w-10 h-10 rounded-xl flex items-center justify-center text-white font-black">
            M
          </div>
          <span className="font-black text-xl text-slate-800 tracking-tight">McAffey's GRAM</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-500">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-72 bg-white border-r-4 border-yellow-200 shadow-[4px_0_0_0_#FEF3C7] transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 h-full flex flex-col justify-between">
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white text-2xl font-black shadow-lg">M</div>
              <span className="text-xl font-black text-slate-800 tracking-tight">McAffey's GRAM</span>
            </div>

            <nav className="flex-1 space-y-3">
              <NavItem icon={Home} label="Dashboard" tab="home" />
              <NavItem icon={MessageCircle} label="Study Chat" tab="chat" />
              <NavItem icon={BookOpen} label="Flashcards" tab="flashcards" />
            </nav>
          </div>

          <div className="space-y-4">
            <div className="bg-pink-100 p-4 rounded-2xl border-4 border-pink-200 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-pink-400 border-2 border-white shadow-sm shrink-0"></div>
              <div className="overflow-hidden">
                <p className="text-[10px] font-black text-pink-700 uppercase">Level {Math.floor(profile.streak.current / 5) + 1} Scout</p>
                <p className="font-black text-slate-800 truncate">{profile.displayName}</p>
              </div>
            </div>
            
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors w-full">
              <Settings size={18} />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative pt-16 lg:pt-0 bg-[#FFFBEB]">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <Dashboard 
                streak={profile.streak} 
                memories={profile.memories} 
                onSelectMemory={(m) => {
                  handleSendMessage(`Can you explain more about this memory: ${m.title}?`);
                  setActiveTab('chat');
                }}
              />
            </motion.div>
          )}

          {activeTab === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <Chat 
                messages={messages} 
                onSendMessage={handleSendMessage} 
                isTyping={isTyping} 
              />
            </motion.div>
          )}

          {activeTab === 'flashcards' && (
            <motion.div key="flashcards" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <Flashcards 
                cards={profile.flashcards} 
                onGenerate={handleGenerateCardsFromChat}
                isGenerating={isGeneratingCards}
                onReview={handleFlashcardReview}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
