import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { MessageAuthor } from '../types';
import { ChatMessageDisplay } from './ChatMessage';
import { Spinner } from './Spinner';
import { SendIcon, ChevronDownIcon } from './Icon';
import type { Agent } from '../constants';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (prompt: string) => void;
  agent: Agent;
  isGoogleSignedIn: boolean;
  onSaveToDocs: (content: string) => Promise<{ id: string, name: string, webViewLink: string }>;
  customInstruction: string;
  onCustomInstructionChange: (instruction: string) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
    messages, 
    isLoading, 
    onSendMessage, 
    agent, 
    isGoogleSignedIn, 
    onSaveToDocs,
    customInstruction,
    onCustomInstructionChange
}) => {
  const [prompt, setPrompt] = useState('');
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onSendMessage(prompt);
      setPrompt('');
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-grow p-4 md:p-6 overflow-y-auto space-y-6">
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
            <div className="text-5xl mb-4">✨</div>
            <h2 className="text-2xl font-semibold text-gray-300">Welcome to the {agent.name}</h2>
            <p className="max-w-md mt-2">{agent.description}</p>
          </div>
        )}
        {messages.map((msg, index) => (
          <ChatMessageDisplay 
            key={index} 
            message={msg}
            isGoogleSignedIn={isGoogleSignedIn}
            onSaveToDocs={onSaveToDocs}
          />
        ))}
        {isLoading && messages[messages.length-1]?.author === MessageAuthor.User && (
           <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                 <div className="w-5 h-5">
                    <Spinner />
                 </div>
              </div>
              <div className="max-w-2xl w-full rounded-2xl p-4 bg-gray-700 text-gray-200 rounded-bl-none">
                 <div className="flex flex-col space-y-2">
                    <p className="font-semibold text-sm text-gray-400">{agent.name} is thinking...</p>
                    <div className="h-2 bg-gray-600 rounded-full w-3/4 animate-pulse"></div>
                    <div className="h-2 bg-gray-600 rounded-full w-1/2 animate-pulse"></div>
                 </div>
              </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-gray-700 bg-gray-900/50">
        <div className="mb-2">
            <button 
                onClick={() => setIsInstructionsOpen(!isInstructionsOpen)}
                className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors focus:outline-none"
                aria-expanded={isInstructionsOpen}
                aria-controls="custom-instructions-panel"
            >
                <span>Custom Instructions</span>
                <ChevronDownIcon className={`w-4 h-4 transition-transform ${isInstructionsOpen ? 'rotate-180' : ''}`} />
            </button>
            {isInstructionsOpen && (
                <div id="custom-instructions-panel" className="mt-2">
                  <textarea
                      value={customInstruction}
                      onChange={(e) => onCustomInstructionChange(e.target.value)}
                      placeholder="e.g., 'Write in a friendly and casual tone.' or 'Focus on benefits for small business owners.'"
                      className="w-full bg-gray-700 text-gray-200 placeholder-gray-500 rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
                      rows={3}
                  />
                </div>
            )}
        </div>
        <form onSubmit={handleSubmit} className="flex items-center space-x-3">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                }
            }}
            placeholder={agent.placeholder}
            className="flex-grow bg-gray-700 text-gray-200 placeholder-gray-500 rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            rows={1}
            disabled={isLoading}
            style={{ maxHeight: '150px' }}
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="flex-shrink-0 w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center transition-all duration-200 hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800"
          >
            {isLoading ? <Spinner /> : <SendIcon />}
          </button>
        </form>
      </div>
    </div>
  );
};