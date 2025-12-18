import React, { createContext, useContext, useEffect, useState } from 'react';
import { IUser, IChatbot, IApp } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useChatbot } from '../hooks/useChatbot';
import { chatbotApi, appApi } from '../services/api';

interface AppContextType {
  // User state
  app: IApp | null;
  user: IUser | null;
  userLoading: boolean;
  userError: string | null;
  
  // Chatbot state
  chatbots: IChatbot[];
  currentChatbot: IChatbot | null;
  chatbotLoading: boolean;
  chatbotError: string | null;
  
  // Auth methods
  login: (credentials: any) => Promise<any>;
  register: (userData: any) => Promise<any>;
  logout: () => Promise<void>;
  resetUser: (token: string) => Promise<IUser>;
  updateUser: (updates: Partial<IUser>) => Promise<IUser>;
  
  // Chatbot methods
  createChatbot: (data: any) => Promise<IChatbot>;
  updateChatbot: (id: string, request: any) => Promise<IChatbot>;
  deleteChatbot: (id: string) => Promise<void>;
  setCurrentChatbot: (chatbot: IChatbot | null) => void;
  getChatbotById: (id: string) => Promise<IChatbot>;
  
  // App state
  isInitialized: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: React.ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const auth = useAuth();
  const chatbot = useChatbot(auth.user?.appId);
  const [currentChatbot, setCurrentChatbot] = useState<IChatbot | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [app, setApp] = useState<IApp | null>(null);

  // Persist current chatbot selection in localStorage
  const handleSetCurrentChatbot = (chatbotValue: IChatbot | null) => {
    setCurrentChatbot(chatbotValue);

    if (typeof window !== 'undefined') {
      if (chatbotValue?._id) {
        window.localStorage.setItem('botId', chatbotValue._id);
      } else {
        window.localStorage.removeItem('botId');
      }
    }
  };

  // Load app by appId when user is available
  useEffect(() => {
    const loadApp = async () => {
      const appId = auth.user?.appId;
      if (!appId || app) return; // Skip if no appId or app already loaded

      try {
        const appData = await appApi.getById(appId);
        setApp(appData);
      } catch (error: any) {
        console.error('Failed to load app:', error);
      }
    };

    if (auth.user && !auth.loading && auth.user.appId) {
      loadApp();
    }
  }, [auth.user?.appId, auth.loading]);

  // Initialize current chatbot when chatbots are loaded
  useEffect(() => {
    const initializeChatbot = async () => {
      if (chatbot.chatbots.length > 0 && !currentChatbot && !chatbot.loading) {
        try {
          let targetBotId: string | undefined;

          // Try to restore last selected bot from localStorage
          if (typeof window !== 'undefined') {
            const storedBotId = window.localStorage.getItem('botId') || undefined;
            if (
              storedBotId &&
              chatbot.chatbots.some((bot: IChatbot) => bot._id === storedBotId)
            ) {
              targetBotId = storedBotId;
            }
          }

          // Fallback to first chatbot if stored id is missing or invalid
          if (!targetBotId) {
            targetBotId = chatbot.chatbots[0]._id;
          }

          // Load chatbot by id and set as current
          if (targetBotId) {
            const chatbotData = await chatbotApi.getById(targetBotId);
            handleSetCurrentChatbot(chatbotData);
          }
        } catch (error) {
          console.error('Failed to initialize chatbot:', error);
        }
      }
    };
    
    initializeChatbot();
    
    // Mark as initialized when auth loading is complete
    if (!auth.loading) {
      setIsInitialized(true);
    }
  }, [chatbot.chatbots, currentChatbot, auth.loading, chatbot.loading]);

  const contextValue: AppContextType = {
    // User state
    app: app,
    user: auth.user,
    userLoading: auth.loading,
    userError: auth.error,
    
    // Chatbot state
    chatbots: chatbot.chatbots,
    currentChatbot,
    chatbotLoading: chatbot.loading,
    chatbotError: chatbot.error,
    
    // Auth methods
    login: auth.login,
    register: auth.register,
    logout: auth.logout,
    updateUser: auth.updateUser,
    resetUser: auth.resetUser,
    
    // Chatbot methods
    createChatbot: chatbot.createChatbot,
    updateChatbot: chatbot.updateChatbot,
    deleteChatbot: chatbot.deleteChatbot,
    getChatbotById: chatbotApi.getById,
    setCurrentChatbot: handleSetCurrentChatbot,
    
    // App state
    isInitialized,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};