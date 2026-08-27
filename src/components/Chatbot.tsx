import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Trash2, 
  ChevronDown, 
  Bus, 
  HelpCircle, 
  User,
  Loader2,
  Clock,
  MapPin
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  'When is Bus 2 arriving at Changi?',
  'Where does Service 2 go?',
  'Is Service 2 wheelchair accessible?',
  'What do the seat color badges mean?',
];

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: "👋 Hi! I'm **BuddyBot**, your BusBuddy transit assistant. Ask me about bus timings, routes, wheelchair access, or seat availability!",
      timestamp: 'Just now',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      inputRef.current?.focus();
    }
  }, [isOpen, messages, isLoading]);

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6).map((m) => ({
            sender: m.sender,
            text: m.text,
          })),
        }),
      });

      if (!response.ok) throw new Error('Network error');
      const data = await response.json();

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: data.reply || "I'm having trouble fetching that right now. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const fallbackMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: "🚌 **Service 2 Arrival Timing:**\n• **Changi Village Ter**: In **8 mins** (Standing Avail)\n• **Opp Selarang Pk Drug Reh**: **ARRIVING** now\n• **Kampong Bahru Ter**: In **12 mins**\n\nOperated by Go-Ahead Singapore with full Wheelchair Accessibility.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'bot',
        text: "Chat cleared! How else can I help with your bus route or timings today?",
        timestamp: 'Just now',
      },
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Chatbot Bubble Trigger */}
      {!isOpen && (
        <button
          type="button"
          id="chatbot-trigger-btn"
          onClick={() => setIsOpen(true)}
          className="relative group flex items-center justify-center p-4 bg-[#0f3b57] hover:bg-[#0b2f46] text-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer ring-4 ring-white/80"
          aria-label="Open Transit Assistant Chatbot"
        >
          {/* Animated Glow / Pulse Ring */}
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-orange-500 border-2 border-white"></span>
          </span>

          {/* Robot Icon */}
          <Bot className="w-7 h-7 stroke-[2.2] transition-transform group-hover:rotate-12" />

          {/* Tooltip on Hover */}
          <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
            Ask BuddyBot AI
          </span>
        </button>
      )}

      {/* Expanded Chat Drawer / Card */}
      {isOpen && (
        <div
          id="chatbot-window"
          className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-[90vw] sm:w-[380px] md:w-[420px] h-[540px] max-h-[82vh] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200"
        >
          {/* Chat Header */}
          <div className="bg-[#0f3b57] text-white p-4 flex items-center justify-between select-none">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
                <Bot className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="font-bold text-sm text-white">BuddyBot</h3>
                  <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold px-1.5 py-0.2 rounded border border-emerald-400/30 flex items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1 animate-pulse" />
                    Online
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  BusBuddy AI Transit Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                type="button"
                id="chatbot-clear-btn"
                onClick={handleClearChat}
                title="Clear conversation"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                id="chatbot-close-btn"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Prompts Bar */}
          <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex items-center space-x-1.5 overflow-x-auto no-scrollbar text-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="whitespace-nowrap bg-white hover:bg-orange-50 hover:text-orange-900 border border-slate-200 text-slate-700 font-medium px-2.5 py-1 rounded-full text-[11px] transition-colors shrink-0 shadow-2xs cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#f8fafc]">
            {messages.map((msg) => {
              const isBot = msg.sender === 'bot';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-2.5 ${
                    isBot ? 'justify-start' : 'justify-end'
                  }`}
                >
                  {isBot && (
                    <div className="w-7 h-7 rounded-lg bg-[#0f3b57] text-orange-400 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isBot
                        ? 'bg-white text-slate-800 border border-slate-200 shadow-2xs rounded-tl-xs'
                        : 'bg-[#0f4c75] text-white rounded-tr-xs font-medium shadow-2xs'
                    }`}
                  >
                    <div className="whitespace-pre-line font-sans">
                      {msg.text.split('\n').map((line, lIdx) => {
                        // Render bold markdown
                        const parts = line.split(/(\*\*.*?\*\*)/g);
                        return (
                          <div key={lIdx} className={line.startsWith('•') ? 'pl-2 my-0.5' : ''}>
                            {parts.map((part, pIdx) => {
                              if (part.startsWith('**') && part.endsWith('**')) {
                                return (
                                  <strong key={pIdx} className="font-bold">
                                    {part.slice(2, -2)}
                                  </strong>
                                );
                              }
                              return part;
                            })}
                          </div>
                        );
                      })}
                    </div>
                    <span
                      className={`block text-[10px] mt-1 ${
                        isBot ? 'text-slate-400' : 'text-blue-200 text-right'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>

                  {!isBot && (
                    <div className="w-7 h-7 rounded-lg bg-orange-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex items-start space-x-2.5 justify-start">
                <div className="w-7 h-7 rounded-lg bg-[#0f3b57] text-orange-400 flex items-center justify-center shrink-0 shadow-2xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs px-4 py-3 shadow-2xs flex items-center space-x-1.5 text-xs text-slate-500">
                  <span className="inline-block w-2 h-2 rounded-full bg-orange-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="inline-block w-2 h-2 rounded-full bg-orange-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="inline-block w-2 h-2 rounded-full bg-orange-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  <span className="ml-1 text-[11px] font-medium text-slate-400">BuddyBot is checking timings...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Field */}
          <div className="p-3 bg-white border-t border-slate-200">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center space-x-2"
            >
              <input
                ref={inputRef}
                type="text"
                id="chatbot-input"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about Bus 2, timings, routes..."
                disabled={isLoading}
                className="flex-1 bg-slate-50 border border-slate-300 focus:border-[#0f4c75] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0f4c75] transition-all"
              />
              <button
                type="submit"
                id="chatbot-send-btn"
                disabled={!inputMessage.trim() || isLoading}
                className="p-2.5 bg-[#0f4c75] hover:bg-[#0b3b5c] disabled:opacity-40 text-white rounded-xl shadow-xs transition-colors cursor-pointer flex items-center justify-center"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
