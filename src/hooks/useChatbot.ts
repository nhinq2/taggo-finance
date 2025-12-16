import { useState, useEffect, useCallback } from 'react';
import { ContentConfig, IChatbot } from '../types';
import { chatbotApi } from '../services/api';

interface CreateChatbotRequest {
  name: string;
  basePrompt: string;
  temperature: number;
  language: string;
  timeZone: string;
  userId: string;
  appId: string;
}

interface UpdateChatbotRequest extends Partial<CreateChatbotRequest> {
  contentConfig?: ContentConfig;
}

export function useChatbot(appId?: string) {
  const [chatbots, setChatbots] = useState<IChatbot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChatbots = useCallback(async () => {
    if (!appId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const bots = await chatbotApi.getAll(appId);
      setChatbots(bots);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load chatbots';
      setError(errorMessage);
      console.error('Failed to load chatbots:', err);
    } finally {
      setLoading(false);
    }
  }, [appId]);

  useEffect(() => {
    loadChatbots();
  }, [loadChatbots]);

  const createChatbot = useCallback(async (request: CreateChatbotRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      const newChatbot = await chatbotApi.create(request);
      setChatbots(prev => [newChatbot, ...prev]);
      return newChatbot;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create chatbot';
      setError(errorMessage);
      console.error('Failed to create chatbot:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateChatbot = useCallback(async (id: string, request: UpdateChatbotRequest) => {
    setLoading(true);
    setError(null);
    
    try {
      await chatbotApi.update(id, request);
      //get updated chatbot
      const resultChatbot = await chatbotApi.getById(id);
      setChatbots(prev => prev.map(bot => 
        bot._id === id ? resultChatbot : bot
      ));
      return resultChatbot;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update chatbot';
      setError(errorMessage);
      console.error('Failed to update chatbot:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteChatbot = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    
    try {
      await chatbotApi.delete(id);
      setChatbots(prev => prev.filter(bot => bot._id !== id));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete chatbot';
      setError(errorMessage);
      console.error('Failed to delete chatbot:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const enhanceContent = useCallback(async (
    chatbotId: string, 
    content: string, 
    action: 'improve' | 'summarize' | 'shorten' | 'expand'
  ) => {
    setLoading(true);
    setError(null);
    
    try {
      const enhancedContent = await chatbotApi.enhanceContent(chatbotId, content, action);
      return enhancedContent;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to enhance content';
      setError(errorMessage);
      console.error('Failed to enhance content:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    chatbots,
    loading,
    error,
    createChatbot,
    updateChatbot,
    deleteChatbot,
    enhanceContent,
    refetch: loadChatbots,
  };
}