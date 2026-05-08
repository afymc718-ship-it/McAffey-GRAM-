import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Check, X, BookOpen, BrainCircuit, Sparkles } from 'lucide-react';
import { Flashcard } from '../types';

interface FlashcardsProps {
  cards: Flashcard[];
  onGenerate: () => void;
  isGenerating: boolean;
  onReview: (cardId: string, success: boolean) => void;
}

export const Flashcards: React.FC<FlashcardsProps> = ({ cards, onGenerate, isGenerating, onReview }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [direction, setDirection] = useState(0);

  const currentCard = cards[currentIndex];

  const handleNext = (success: boolean) => {
    onReview(currentCard.id, success);
    setDirection(1);
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
      setDirection(0);
    }, 200);
  };

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-gray-50">
        <div className="w-20 h-20 bg-indigo-100 rounded-3xl flex items-center justify-center mb-6 shadow-inner text-indigo-600">
          <BookOpen size={40} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No flashcards yet</h2>
        <p className="text-gray-500 mb-8 max-w-sm">
          McAffey's GRAM can create custom flashcards based on your study conversations. Try chatting first!
        </p>
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                <RotateCcw size={20} />
              </motion.div>
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Generate from Chat
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-hidden">
      <div className="p-6 border-b bg-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Flashcards</h2>
          <p className="text-sm text-gray-500">Practice retrieval to boost memory</p>
        </div>
        <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-medium">
          {currentIndex + 1} / {cards.length}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
        <div className="w-full max-w-md perspective-1000">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ x: direction * 300, opacity: 0, rotateY: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -direction * 300, opacity: 0 }}
              transition={{ type: 'spring', damping: 20, stiffness: 100 }}
              className="relative w-full h-80 cursor-pointer"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: 'spring', damping: 15 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="w-full h-full"
              >
                {/* Front */}
                <div 
                  className={`absolute w-full h-full backface-hidden bg-white border-2 border-indigo-100 rounded-3xl shadow-xl p-8 flex flex-col items-center justify-center text-center`}
                >
                  <span className="absolute top-4 left-4 text-[10px] uppercase tracking-widest text-indigo-400 font-bold">Front</span>
                  <p className="text-2xl text-gray-800 font-medium">{currentCard.front}</p>
                  <p className="absolute bottom-6 text-sm text-gray-400 flex items-center gap-1">
                    <RotateCcw size={14} /> Click to flip
                  </p>
                </div>

                {/* Back */}
                <div 
                  style={{ transform: 'rotateY(180deg)' }}
                  className={`absolute w-full h-full backface-hidden bg-indigo-600 border-2 border-indigo-500 rounded-3xl shadow-xl p-8 flex flex-col items-center justify-center text-center text-white`}
                >
                  <span className="absolute top-4 left-4 text-[10px] uppercase tracking-widest text-indigo-200 font-bold">Back</span>
                  <p className="text-xl leading-relaxed">{currentCard.back}</p>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex gap-6 mt-12">
          <button
            onClick={() => handleNext(false)}
            className="w-16 h-16 bg-white rounded-full border border-red-100 flex items-center justify-center text-red-500 hover:bg-red-50 transition-all shadow-md active:scale-95"
            title="Still learning"
          >
            <X size={28} />
          </button>
          <button
            onClick={() => handleNext(true)}
            className="w-16 h-16 bg-white rounded-full border border-green-100 flex items-center justify-center text-green-500 hover:bg-green-50 transition-all shadow-md active:scale-95"
            title="Got it!"
          >
            <Check size={28} />
          </button>
        </div>
      </div>

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .backface-hidden { backface-visibility: hidden; }
      `}</style>
    </div>
  );
};
