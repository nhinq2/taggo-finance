import axios from 'axios';
const baseUrl = import.meta.env.VITE_APP_CHAT_URL;
const isDev = import.meta.env.DEV;
export const useAI = async ({
  chatModel = 'gpt-4.1-mini',
  systemPrompt,
  prompt,
  appChatUrl = isDev ? `${baseUrl}/api/llm/chat` : '/api/llm/chat',
  isAssistant,
}: {
  projectId?: string;
  chatModel?: string;
  systemPrompt?: string;
  prompt?: string;
  appChatUrl?: string;
  isAssistant?: boolean;
}) => {

  try {
    const response = await axios.post(
      appChatUrl,
      {
        model: chatModel,
        systemPrompt,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        stream: false,
      },
      {
        headers: {
          'x-api-key':
          isAssistant ? import.meta.env.VITE_API_TOKEN : 
            import.meta.env.VITE_DEV_API_KEY || 
            import.meta.env.VITE_API_TOKEN ||
            '',
        },
      }
    );

    const text = response.data?.message || '';
    return text;
  } catch (error) {
    console.error('Error in useAI:', error);
    return null;
  }
};
