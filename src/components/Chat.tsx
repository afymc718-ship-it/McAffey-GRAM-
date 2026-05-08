import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Paperclip, Mic, X, ChevronRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { Message, Attachment } from '../types';
import { chatWithScholar } from '../lib/gemini';
import { VoiceRecorder } from './VoiceRecorder';

interface ChatProps {
  messages: Message[];
  onSendMessage: (content: string, attachments?: Attachment[]) => void;
  isTyping: boolean;
}

export const Chat: React.FC<ChatProps> = ({ messages, onSendMessage, isTyping }) => {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (input.trim() || attachments.length > 0) {
      onSendMessage(input, attachments);
      setInput('');
      setAttachments([]);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        const newAttachment: Attachment = {
          type: file.type.startsWith('image/') ? 'image' : 'file',
          url,
          name: file.name,
          mimeType: file.type
        };
        setAttachments(prev => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleVoiceComplete = (blob: Blob, duration: number) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      const newAttachment: Attachment = {
        type: 'voice',
        url,
        name: `Voice Note (${duration}s)`,
        mimeType: blob.type
      };
      setAttachments(prev => [...prev, newAttachment]);
      setIsRecording(false);
    };
    reader.readAsDataURL(blob);
  };

  const parseClickableQuestions = (text: string) => {
    // Regex to find "Clickable Questions" pattern
    // This is a simple heuristic: lines starting with Q: or bracketed numbers at the end
    const parts = text.split(/\n\s*Clickable Questions:?\s*\n/i);
    const mainContent = parts[0];
    const questionsSection = parts[1] || "";
    
    const questions = questionsSection
      .split(/\n/)
      .map(q => q.replace(/^\d+\.\s*|^\-\s*|^Q:\s*/, '').trim())
      .filter(q => q.length > 1);

    return { mainContent, questions };
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const { mainContent, questions } = msg.role === 'model' ? parseClickableQuestions(msg.content) : { mainContent: msg.content, questions: [] };
            
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] space-y-2`}>
                  <div className={`p-4 rounded-2xl ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-none shadow-md' 
                      : 'bg-gray-100 text-gray-800 rounded-tl-none border border-gray-200'
                  }`}>
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {msg.attachments.map((at, i) => (
                          <div key={i} className="max-w-[200px]">
                            {at.type === 'image' ? (
                              <img src={at.url} alt={at.name} className="rounded-lg max-h-48 object-cover border border-white/20" />
                            ) : (
                              <div className="flex items-center gap-2 bg-black/10 p-2 rounded text-xs">
                                {at.type === 'voice' ? <Mic size={14} /> : <Paperclip size={14} />}
                                <span className="truncate">{at.name}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="prose prose-sm max-w-none dark:prose-invert prose-p:leading-relaxed prose-pre:bg-black/10">
                      <ReactMarkdown>{mainContent}</ReactMarkdown>
                    </div>
                  </div>

                  {questions.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {questions.map((q, i) => (
                        <button
                          key={i}
                          onClick={() => onSendMessage(q)}
                          className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full border border-indigo-100 hover:bg-indigo-100 transition-colors flex items-center gap-1 group"
                        >
                          <Sparkles size={12} className="text-indigo-400 group-hover:text-indigo-600" />
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  <div className={`text-[10px] text-gray-400 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none flex gap-1">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t bg-gray-50/50">
        <AnimatePresence>
          {attachments.length > 0 && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex gap-2 overflow-x-auto pb-4"
            >
              {attachments.map((at, i) => (
                <div key={i} className="relative flex-shrink-0 group">
                  {at.type === 'image' ? (
                    <img src={at.url} className="h-16 w-16 object-cover rounded-lg border border-indigo-200" alt="upload" />
                  ) : (
                    <div className="h-16 w-16 flex flex-col items-center justify-center bg-white border border-indigo-200 rounded-lg text-[10px]">
                      {at.type === 'voice' ? <Mic size={16} /> : <Paperclip size={16} />}
                      <span className="truncate w-full text-center px-1">file</span>
                    </div>
                  )}
                  <button 
                    onClick={() => removeAttachment(i)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col gap-3">
          {isRecording ? (
            <VoiceRecorder 
              onRecordingComplete={handleVoiceComplete}
              onCancel={() => setIsRecording(false)}
            />
          ) : (
            <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-gray-200 shadow-sm focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
              >
                <Paperclip size={20} />
              </button>
              <button 
                onClick={() => setIsRecording(true)}
                className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                title="Voice Note"
              >
                <Mic size={20} />
              </button>
              
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask ScholarBuddy anything..."
                className="flex-1 px-2 py-1 focus:outline-none text-gray-700"
              />
              
              <button 
                onClick={handleSend}
                disabled={!input.trim() && attachments.length === 0}
                className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all"
              >
                <Send size={20} />
              </button>
            </div>
          )}
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload}
            multiple
            className="hidden" 
            accept="image/*, .pdf, .doc, .docx, .txt"
          />
        </div>
      </div>
    </div>
  );
};
