import React, { useState } from 'react';
import { Loader2, Bot, ChevronDown, Check } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { IChatbot } from '../types';
import { useNavigate } from 'react-router-dom';

const SelectAgent: React.FC = () => {
  const {
    chatbots,
    currentChatbot,
    chatbotLoading,
    setCurrentChatbot,
    getChatbotById,
  } = useAppContext();

  const [switching, setSwitching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const selectedBot = currentChatbot;

  const handleSelect = async (selectedId: string) => {
    setIsOpen(false);

    // Clear selection
    if (!selectedId) {
      setCurrentChatbot(null);
      return;
    }

    // If already selected, do nothing
    if (currentChatbot && currentChatbot._id === selectedId) {
      return;
    }

    try {
      setSwitching(true);
      // Load full chatbot data by id, then set as current
      const chatbot: IChatbot = await getChatbotById(selectedId);
      setCurrentChatbot(chatbot);
      navigate(-1);
    } catch (error) {
      console.error('Failed to switch chatbot:', error);
    } finally {
      setSwitching(false);
    }
  };

  const isDisabled = chatbotLoading || switching || chatbots.length === 0;

  return (
    <div className="flex items-center justify-center h-screen">
    <div className="w-full max-w-md p-4">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
        Select Agent
      </label>
      
      <div className="relative">
        {/* Custom Select Button */}
        <button
          onClick={() => !isDisabled && setIsOpen(!isOpen)}
          disabled={isDisabled}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl text-left transition-all duration-200 hover:border-blue-400 dark:hover:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-slate-200 dark:disabled:hover:border-slate-700"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              {switching ? (
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              ) : (
                <Bot className="w-5 h-5 text-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                {selectedBot?.name || selectedBot?.appName || 'Select an agent'}
              </div>
              {!selectedBot && chatbots.length === 0 && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  No agents available
                </div>
              )}
            </div>
          </div>
          <ChevronDown 
            className={`w-5 h-5 text-slate-400 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Dropdown Menu */}
        {isOpen && !isDisabled && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Menu */}
            <div className="absolute z-20 w-full mt-2 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-80 overflow-auto">
              {chatbots.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No agents available
                </div>
              ) : (
                <>
                  {/* Clear Selection Option */}
                  {selectedBot && (
                    <>
                      <button
                        onClick={() => handleSelect('')}
                        className="w-full px-4 py-3 text-left text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                      >
                        Clear selection
                      </button>
                      <div className="border-t border-slate-200 dark:border-slate-700" />
                    </>
                  )}
                  
                  {/* Agent Options */}
                  {chatbots.map((bot) => {
                    const isSelected = currentChatbot?._id === bot._id;
                    return (
                      <button
                        key={bot._id}
                        onClick={() => handleSelect(bot._id)}
                        className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group"
                      >
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Bot className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {bot.name || bot.appName || 'Unnamed agent'}
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="w-5 h-5 text-blue-500 flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* Loading State */}
      {(chatbotLoading || switching) && (
        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Loader2 className="w-3 h-3 animate-spin" />
          <span>{switching ? 'Switching agent...' : 'Loading agents...'}</span>
        </div>
      )}
    </div>
    </div>
  );
};

export default SelectAgent;
