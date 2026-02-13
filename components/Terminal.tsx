import React, { useState, useRef, useEffect } from 'react';
import { Send, Cpu, Loader2 } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendChatMessage } from '../services/geminiService';

const Terminal: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'J.A.R.V.I.S. Online. Awaiting instructions.', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Convert internal history format to Gemini format
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const responseText = await sendChatMessage(userMsg.text, history);

      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, modelMsg]);
    } catch (error) {
      console.error(error);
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
    <div className="h-full flex flex-col p-6 max-w-5xl mx-auto">
      <div className="flex-1 bg-jarvis-panel border border-jarvis-border overflow-hidden flex flex-col relative">
        <div className="absolute top-0 left-0 right-0 h-1 bg-jarvis-cyan opacity-20" />
        
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] p-4 border ${
                  msg.role === 'user'
                    ? 'bg-jarvis-cyan/10 border-jarvis-cyan/30 text-white rounded-bl-xl'
                    : 'bg-gray-900/50 border-gray-700 text-jarvis-cyan rounded-br-xl'
                }`}
              >
                <div className="flex items-center space-x-2 mb-2 opacity-50 text-xs font-mono">
                  {msg.role === 'model' && <Cpu size={12} />}
                  <span>{msg.role === 'user' ? 'COMMAND' : 'SYSTEM RESPONSE'}</span>
                  <span>|</span>
                  <span>{msg.timestamp.toLocaleTimeString()}</span>
                </div>
                <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
                  {msg.text}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-900/50 border border-gray-700 p-4 rounded-br-xl flex items-center space-x-3">
                <Loader2 className="animate-spin text-jarvis-cyan" size={16} />
                <span className="text-jarvis-cyan font-mono text-sm animate-pulse">PROCESSING...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-jarvis-border bg-jarvis-panel/90 backdrop-blur-sm">
          <div className="relative flex items-center">
            <span className="absolute left-4 font-mono text-jarvis-cyan">{'>'}</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter system command..."
              className="w-full bg-black/30 border border-jarvis-border text-white font-mono py-3 pl-10 pr-12 focus:outline-none focus:border-jarvis-cyan transition-colors"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 p-2 text-jarvis-cyan hover:bg-jarvis-cyan/10 rounded-full transition-colors disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terminal;
