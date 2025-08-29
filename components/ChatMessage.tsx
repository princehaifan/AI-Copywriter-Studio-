import React, { useState } from 'react';
import type { ChatMessage } from '../types';
import { MessageAuthor } from '../types';
import { UserIcon, BotIcon, CopyIcon, DownloadIcon, CheckIcon, GoogleDocsIcon } from './Icon';

interface ChatMessageDisplayProps {
  message: ChatMessage;
  isGoogleSignedIn?: boolean;
  onSaveToDocs?: (content: string) => Promise<{ id: string, name: string, webViewLink: string }>;
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export const ChatMessageDisplay: React.FC<ChatMessageDisplayProps> = ({ message, isGoogleSignedIn, onSaveToDocs }) => {
  const [copied, setCopied] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [docLink, setDocLink] = useState<string>('');
  const [saveError, setSaveError] = useState<string>('');

  const isUser = message.author === MessageAuthor.User;

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([message.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai-copywriter-output.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveToDocs = async () => {
    if (!isGoogleSignedIn || !onSaveToDocs) return;
    setSaveState('saving');
    setSaveError('');
    try {
      const doc = await onSaveToDocs(message.content);
      setDocLink(doc.webViewLink);
      setSaveState('saved');
    } catch (error) {
      console.error('Failed to save to Google Docs:', error);
      setSaveError(error instanceof Error ? error.message : 'An unknown error occurred.');
      setSaveState('error');
      setTimeout(() => setSaveState('idle'), 5000); // Reset after 5 seconds
    }
  };

  const formattedContent = message.content.split('\n').map((line, index, arr) => (
    <React.Fragment key={index}>
      {line}
      {index < arr.length - 1 && <br />}
    </React.Fragment>
  ));

  const getSaveButtonText = () => {
    switch (saveState) {
      case 'saving': return 'Saving...';
      case 'saved': return 'Saved!';
      case 'error': return 'Error';
      default: return 'Save to Docs';
    }
  };

  return (
    <div className={`flex items-start space-x-4 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white">
          <BotIcon />
        </div>
      )}
      <div className={`max-w-2xl rounded-2xl p-4 ${isUser ? 'bg-indigo-700 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
        <p className="whitespace-pre-wrap">{formattedContent}</p>
        {!isUser && (
          <div className="mt-4 pt-3 border-t border-gray-600 flex items-center space-x-2 flex-wrap gap-y-2">
            <button onClick={handleCopy} className="p-2 rounded-full text-gray-400 hover:bg-gray-600 hover:text-white transition-colors duration-200 text-xs flex items-center space-x-1">
              {copied ? <CheckIcon /> : <CopyIcon />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
            <button onClick={handleDownload} className="p-2 rounded-full text-gray-400 hover:bg-gray-600 hover:text-white transition-colors duration-200 text-xs flex items-center space-x-1">
              <DownloadIcon />
              <span>Download</span>
            </button>
            <button 
              onClick={handleSaveToDocs} 
              disabled={!isGoogleSignedIn || saveState === 'saving'}
              className="p-2 rounded-full text-gray-400 hover:bg-gray-600 hover:text-white transition-colors duration-200 text-xs flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
              title={!isGoogleSignedIn ? "Sign in with Google to enable" : "Save to Google Docs"}
            >
              <GoogleDocsIcon />
              <span>{getSaveButtonText()}</span>
            </button>
            {saveState === 'saved' && docLink && (
              <a href={docLink} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-400 hover:underline">
                Open Doc
              </a>
            )}
             {saveState === 'error' && saveError && (
              <span className="text-xs text-red-400" title={saveError}>
                Failed to save.
              </span>
            )}
          </div>
        )}
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center text-white">
          <UserIcon />
        </div>
      )}
    </div>
  );
};