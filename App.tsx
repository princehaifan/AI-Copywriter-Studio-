import React, { useState, useCallback, useEffect } from 'react';
import { AgentSelector } from './components/AgentSelector';
import { ChatInterface } from './components/ChatInterface';
import { generateContent } from './services/geminiService';
import { AgentType, ChatMessage, MessageAuthor } from './types';
import { AGENTS } from './constants';
import type { Agent } from './constants';
import { GOOGLE_CLIENT_ID, GOOGLE_DRIVE_SCOPE, createGoogleDoc } from './services/googleDriveService';
import { GoogleIcon } from './components/Icon';

// Fix: Correctly type the 'google' object on the Window interface to resolve TypeScript errors.
declare global {
  interface Window {
    google: any;
  }
}

const getChatHistory = (agentType: AgentType): ChatMessage[] => {
  try {
    const savedHistory = localStorage.getItem(`chatHistory_${agentType}`);
    return savedHistory ? JSON.parse(savedHistory) : [];
  } catch (error) {
    console.error('Failed to load chat history from localStorage:', error);
    return [];
  }
};

const getCustomInstructions = (): { [key in AgentType]?: string } => {
    try {
        const saved = localStorage.getItem('customInstructions');
        return saved ? JSON.parse(saved) : {};
    } catch (error) {
        console.error('Failed to load custom instructions from localStorage:', error);
        return {};
    }
};

const App: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState<Agent>(AGENTS[0]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => getChatHistory(selectedAgent.type));
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [accessToken, setAccessToken] = useState<string | null>(localStorage.getItem('google_access_token'));
  const [tokenClient, setTokenClient] = useState<any>(null);

  const [customInstructions, setCustomInstructions] = useState<{ [key in AgentType]?: string }>(getCustomInstructions);

  useEffect(() => {
    const initTokenClient = () => {
      if (window.google && window.google.accounts && GOOGLE_CLIENT_ID) {
        // Fix: Use window.google for consistency and to align with the updated global type definition.
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: GOOGLE_DRIVE_SCOPE,
          callback: (tokenResponse: any) => {
            if (tokenResponse && tokenResponse.access_token) {
              setAccessToken(tokenResponse.access_token);
              localStorage.setItem('google_access_token', tokenResponse.access_token);
            }
          },
          error_callback: (error: any) => {
            console.error('Google Auth Error:', error);
            setError('Google authentication failed.');
          }
        });
        setTokenClient(client);
      }
    };
    
    if (window.google) {
      initTokenClient();
    } else {
      // Fix: Cast the script element to HTMLScriptElement to access the 'onload' property.
      const script = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
      if (script) {
        script.onload = initTokenClient;
      }
    }
  }, []);

  useEffect(() => {
    try {
      if (chatHistory.length > 0) {
        localStorage.setItem(`chatHistory_${selectedAgent.type}`, JSON.stringify(chatHistory));
      }
    } catch (error) {
      console.error('Failed to save chat history to localStorage:', error);
    }
  }, [chatHistory, selectedAgent.type]);

  const handleAgentSelect = useCallback((agentType: AgentType) => {
    const newAgent = AGENTS.find(agent => agent.type === agentType);
    if (newAgent) {
      setSelectedAgent(newAgent);
      setChatHistory(getChatHistory(agentType));
      setError(null);
    }
  }, []);
  
  const handleCustomInstructionChange = useCallback((instruction: string) => {
    const newInstructions = { ...customInstructions, [selectedAgent.type]: instruction };
    setCustomInstructions(newInstructions);
    try {
      localStorage.setItem('customInstructions', JSON.stringify(newInstructions));
    } catch (error) {
      console.error('Failed to save custom instructions to localStorage:', error);
    }
  }, [customInstructions, selectedAgent.type]);

  const handleSendMessage = useCallback(async (prompt: string) => {
    if (!prompt.trim()) return;

    setError(null);
    setIsLoading(true);
    const newUserMessage: ChatMessage = { author: MessageAuthor.User, content: prompt };
    setChatHistory(prev => [...prev, newUserMessage]);

    try {
      const customInstruction = customInstructions[selectedAgent.type] || '';
      const fullSystemInstruction = [selectedAgent.systemInstruction, customInstruction].filter(Boolean).join('\n\n');
      
      const aiResponse = await generateContent(prompt, fullSystemInstruction);
      const newAiMessage: ChatMessage = { author: MessageAuthor.AI, content: aiResponse };
      setChatHistory(prev => [...prev, newAiMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to get response from AI. Please check your API key and try again. Error: ${errorMessage}`);
      const errorAiMessage: ChatMessage = { author: MessageAuthor.AI, content: "Sorry, I couldn't process that request. Please try again later." };
      setChatHistory(prev => [...prev, errorAiMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedAgent, customInstructions]);

  const handleGoogleSignIn = () => {
    if (tokenClient) {
      tokenClient.requestAccessToken();
    } else {
      setError("Google Auth client is not ready. Please try again in a moment.");
    }
  };

  const handleGoogleSignOut = () => {
    if (accessToken) {
      // Fix: Use window.google for consistency and to align with the updated global type definition.
      window.google.accounts.oauth2.revoke(accessToken, () => {
        setAccessToken(null);
        localStorage.removeItem('google_access_token');
      });
    }
  };

  const handleSaveToDocs = async (content: string) => {
    if (!accessToken) {
      throw new Error("You must be signed in to save to Google Docs.");
    }
    const agentName = selectedAgent.name;
    const timestamp = new Date().toLocaleString();
    const title = `AI Copywriter - ${agentName} - ${timestamp}`;
    
    return createGoogleDoc(title, content, accessToken);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100 font-sans">
      <header className="relative w-full text-center p-4 border-b border-gray-700 shadow-lg bg-gray-800">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
          AI Copywriter Studio
        </h1>
        <p className="text-sm text-gray-400 mt-1">Select an agent and enter a prompt to generate marketing content.</p>
        <div className="absolute top-1/2 -translate-y-1/2 right-4 md:right-8">
          {accessToken ? (
            <button onClick={handleGoogleSignOut} className="px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-200 bg-gray-700 text-gray-300 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500">
              Sign Out
            </button>
          ) : (
            <button onClick={handleGoogleSignIn} className="px-3 py-2 text-sm font-semibold rounded-lg transition-all duration-200 bg-white text-gray-800 hover:bg-gray-200 flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500">
              <GoogleIcon />
              <span>Sign in with Google</span>
            </button>
          )}
        </div>
      </header>
      
      <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden">
        <div className="w-full max-w-4xl h-full flex flex-col bg-gray-800 rounded-2xl shadow-2xl border border-gray-700">
          <AgentSelector
            agents={AGENTS}
            selectedAgent={selectedAgent.type}
            onSelectAgent={handleAgentSelect}
          />
          {error && (
            <div className="p-4 bg-red-900/50 text-red-300 border-b border-gray-700 text-center text-sm">
              {error}
            </div>
          )}
          <ChatInterface
            messages={chatHistory}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
            agent={selectedAgent}
            isGoogleSignedIn={!!accessToken}
            onSaveToDocs={handleSaveToDocs}
            customInstruction={customInstructions[selectedAgent.type] || ''}
            onCustomInstructionChange={handleCustomInstructionChange}
          />
        </div>
      </main>
    </div>
  );
};

export default App;