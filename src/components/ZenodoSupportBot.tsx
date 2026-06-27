import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, MessageSquare, X, Send, Trash2, HelpCircle, Sparkles, ArrowRight, ExternalLink } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const FAQ_SUGGESTIONS = [
  {
    question: "What is Zenodo Sandbox?",
    prompt: "What is Zenodo Sandbox and how does it differ from production?"
  },
  {
    question: "How do I get an API token?",
    prompt: "How can I obtain a Zenodo Personal Access Token (PAT) and what scopes are required?"
  },
  {
    question: "Can I delete a published record?",
    prompt: "Can I delete or modify a deposition on Zenodo once it has been published?"
  },
  {
    question: "What is ZenUploader?",
    prompt: "What is ZenUploader and how does its AI metadata extraction work?"
  }
];

export default function ZenodoSupportBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm **ZenSupport**, your AI guide for Zenodo. I can help you with token configurations, metadata standards, or how to use this ZenUploader tool. Ask me anything, or choose a quick question below!",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handle notification badge
  useEffect(() => {
    if (!isOpen && messages.length > 1) {
      setHasNewMessage(true);
    }
  }, [messages, isOpen]);

  const handleOpenToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setHasNewMessage(false);
    }
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      id: Math.random().toString(36).substring(2, 9),
      role: 'user',
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Read local storage to fetch the saved tokens & Gemini API Key
      let geminiApiKey = '';
      try {
        const saved = localStorage.getItem('zenodo_uploader_tokens');
        if (saved) {
          const config = JSON.parse(saved);
          geminiApiKey = config.geminiApiKey || '';
        }
      } catch (err) {
        console.error('Error reading token config for chatbot:', err);
      }

      if (!geminiApiKey) {
        const missingKeyMessage: Message = {
          id: Math.random().toString(36).substring(2, 9),
          role: 'assistant',
          content: "To ask support questions, please configure **your own Gemini API Key** in the **API Settings** tab. Admin keys are disabled to ensure user accountability.",
          timestamp: new Date()
        };
        setMessages(prev => [...prev, missingKeyMessage]);
        setIsLoading(false);
        return;
      }

      const historyToSend = [...messages, userMessage].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/support/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-gemini-api-key': geminiApiKey
        },
        body: JSON.stringify({ messages: historyToSend })
      });

      if (!res.ok) {
        throw new Error('Failed to get response');
      }

      const data = await res.json();
      
      const assistantMessage: Message = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'assistant',
        content: data.reply || "I'm sorry, I received an empty response. Please try again.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Support Chat Error:", error);
      const errorMessage: Message = {
        id: Math.random().toString(36).substring(2, 9),
        role: 'assistant',
        content: "Oops! I'm having trouble connecting to the support server right now. Please verify your internet connection or try again later.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm("Are you sure you want to clear your support chat session?")) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: "Hello! I'm **ZenSupport**, your AI guide for Zenodo. I can help you with token configurations, metadata standards, or how to use this ZenUploader tool. Ask me anything, or choose a quick question below!",
          timestamp: new Date()
        }
      ]);
    }
  };

  // Simple formatter to handle bold markers **text** and newlines in messages
  const renderFormattedText = (text: string) => {
    // Split by markdown bold format
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-extrabold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 font-sans">
      {/* Floating Action Button */}
      <motion.button
        type="button"
        id="support-chat-toggle"
        onClick={handleOpenToggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center cursor-pointer shadow-2xl border-2 transition-all duration-300 relative ${
          isOpen
            ? 'bg-slate-900 border-slate-850 text-white shadow-slate-900/30'
            : 'bg-indigo-600 border-indigo-500 text-white shadow-indigo-600/35 hover:bg-indigo-700'
        }`}
        title="Zenodo Support Chat"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close-icon"
              initial={{ rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 45, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="chat-icon"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="relative flex items-center justify-center"
            >
              <Bot className="w-5 h-5 sm:w-6 sm:h-6" />
              {hasNewMessage && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-rose-500 border-2 border-white rounded-full animate-bounce" />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat Window Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.92 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed bottom-20 left-4 right-4 h-[calc(100vh-110px)] max-h-[520px] sm:absolute sm:bottom-18 sm:right-0 sm:left-auto sm:w-100 sm:h-[520px] bg-white rounded-2xl border-2 border-slate-200 shadow-2xl flex flex-col overflow-hidden"
            id="support-chat-panel"
          >
            {/* Chat Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b-2 border-slate-950">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-600 border border-indigo-500 rounded-xl flex items-center justify-center text-white">
                  <Bot className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-sans font-black text-xs uppercase tracking-wider text-white">
                      ZenSupport AI
                    </h3>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-ping" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono tracking-wide block">
                    Zenodo Support Assistant
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={clearChat}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Clear chat history"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleOpenToggle}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Minimize chat"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Messages container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className="flex gap-2.5 max-w-[85%]">
                    {m.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 shrink-0 border border-slate-300 mt-0.5">
                        <Bot className="w-4 h-4 text-slate-700" />
                      </div>
                    )}
                    <div className="space-y-1">
                      <div
                        className={`p-3.5 rounded-2xl text-xs leading-relaxed font-medium whitespace-pre-wrap ${
                          m.role === 'user'
                            ? 'bg-indigo-600 text-white rounded-tr-none'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                        }`}
                      >
                        {renderFormattedText(m.content)}
                      </div>
                      <span className="text-[9px] text-slate-400 block px-1 font-mono">
                        {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Bot typing state indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-2.5 max-w-[85%]">
                    <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 shrink-0 border border-slate-300">
                      <Bot className="w-4 h-4 text-slate-700" />
                    </div>
                    <div className="bg-white border border-slate-200 p-3.5 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick suggestions if chat is starting */}
            {messages.length === 1 && (
              <div className="px-3 py-2 bg-slate-50 border-t border-slate-150 space-y-2">
                <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[8px] font-extrabold text-indigo-950 uppercase tracking-wider block">Official Community</span>
                    <span className="text-[9px] text-indigo-700 font-bold block leading-tight">Got questions? Ask our support group.</span>
                  </div>
                  <a
                    href="https://groups.google.com/g/zenuploader"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[8px] py-1 px-2 rounded-md transition-all shrink-0 flex items-center gap-1 cursor-pointer shadow-sm"
                  >
                    Join
                    <ExternalLink className="w-2 h-2" />
                  </a>
                </div>

                <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  Frequently Asked Questions
                </span>
                <div className="grid grid-cols-2 gap-1">
                  {FAQ_SUGGESTIONS.map((faq, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(faq.prompt)}
                      className="text-left bg-white border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/20 text-[9px] p-1.5 rounded-lg text-slate-600 font-bold transition-all cursor-pointer flex items-center justify-between gap-1 group"
                    >
                      <span className="truncate">{faq.question}</span>
                      <ArrowRight className="w-2.5 h-2.5 text-slate-400 group-hover:text-indigo-600 shrink-0 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Input form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(inputValue);
              }}
              className="p-3 border-t-2 border-slate-200 bg-white flex gap-2 items-center"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask a question about Zenodo..."
                className="flex-1 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-xs font-semibold outline-none transition-colors"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 flex items-center justify-center shrink-0 shadow-md shadow-indigo-600/15 disabled:shadow-none transition-all cursor-pointer"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </form>

            {/* Footer notice */}
            <div className="bg-slate-50 border-t border-slate-150 px-4 py-1.5 text-center text-[9px] text-slate-400 font-mono tracking-wider flex items-center justify-center gap-1 uppercase">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Powered by Gemini 3.5 Flash
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
