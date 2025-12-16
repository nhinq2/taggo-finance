import { useCallback, useRef, useState } from 'react';

export interface DataSource {
  id: string;
  metadata: {
    page_number?: number;
    total_pages?: number;
    file_path: string;
    file_name: string;
    private?: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  parts?: { type: string; text: string }[];
  metadata?: any;
  createdAt?: string;
  dataSources?: DataSource[];
}

export type ChatStatus = 'ready' | 'streaming' | 'error';

interface UseCustomChatOptions {
  api: string;
  headers?: Record<string, string>;
  body?: () => any;
  onFinish?: (message: ChatMessage) => void | Promise<void>;
  onDataSources?: (sources: DataSource[]) => void;
  onError?: (error: Error) => void;
}

export function useCustomChat(options: UseCustomChatOptions) {
  const { api, headers = {}, body, onFinish, onDataSources, onError } = options;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>('ready');
  const [error, setError] = useState<Error | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const currentMessageIdRef = useRef<string>('');
  const currentDataSourcesRef = useRef<DataSource[]>([]);

  const generateId = () => `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const sendMessage = useCallback(async (userMessage: { text: string }) => {
    if (status === 'streaming') {
      console.warn('Already streaming, ignoring new message');
      return;
    }

    const userMsgId = generateId();
    const assistantMsgId = generateId();
    currentMessageIdRef.current = assistantMsgId;
    currentDataSourcesRef.current = [];

    // Add user message
    const newUserMessage: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: userMessage.text,
      parts: [{ type: 'text', text: userMessage.text }],
    };

    setMessages(prev => [...prev, newUserMessage]);
    setStatus('streaming');
    setError(null);

    // Create abort controller for this request
    abortControllerRef.current = new AbortController();

    try {
      // Build messages for API - include conversation history for context
      const allMessages = [...messages, newUserMessage];

      // Limit to last 20 messages to avoid token limits (keep last 10 exchanges)
      const recentMessages = allMessages.slice(-20);

      const messagesToSend = recentMessages.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      const requestBody = {
        messages: messagesToSend,
        ...(body ? body() : {}),
      };

      const response = await fetch(api, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify(requestBody),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Add empty assistant message that will be filled by streaming
      const assistantMessage: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        parts: [{ type: 'text', text: '' }],
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedContent = '';

      if (!reader) {
        throw new Error('Response body is not readable');
      }

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          const trimmedLine = line.trim();

          if (!trimmedLine || trimmedLine === 'data: [DONE]') {
            continue;
          }

          // Handle both "data: " prefix and direct JSON
          let jsonStr = trimmedLine;
          if (trimmedLine.startsWith('data: ')) {
            jsonStr = trimmedLine.slice(6); // Remove 'data: ' prefix
          }

          try {
            const data = JSON.parse(jsonStr);

            // Handle different SSE formats
            let content = '';

            // Your API format: {"type":"text-delta","delta":"content"}
            if (data.type === 'text-delta' && data.delta) {
              content = data.delta;
            }
            // Skip text-start and text-end events
            else if (data.type === 'text-start' || data.type === 'text-end') {
              continue;
            }
            // OpenAI format
            else if (data.choices?.[0]?.delta?.content) {
              content = data.choices[0].delta.content;
            }
            // Generic formats
            else if (data.content) {
              content = data.content;
            } else if (data.text) {
              content = data.text;
            } else if (typeof data === 'string') {
              content = data;
            }

            if (content) {
              accumulatedContent += content;

              // Update the assistant message with accumulated content
              setMessages(prev => {
                const newMessages = [...prev];
                const lastMsg = newMessages[newMessages.length - 1];
                if (lastMsg && lastMsg.id === assistantMsgId) {
                  lastMsg.content = accumulatedContent;
                  lastMsg.parts = [{ type: 'text', text: accumulatedContent }];
                }
                return newMessages;
              });
            }

            // Handle data-sources type
            if (data.type === 'data-sources' && data.data) {
              const sources: DataSource[] = data.data
                .map((item: any) => ({
                  id: item.node?.id_ || item.node?.id,
                  metadata: {
                    page_number: item.node?.metadata?.page_number,
                    total_pages: item.node?.metadata?.total_pages,
                    file_path: item.node?.metadata?.file_path,
                    file_name: item.node?.metadata?.file_name,
                    private: item.node?.metadata?.private,
                  }
                }))
                .filter((source: DataSource) => source.metadata.file_name); // Filter valid sources

              if (sources.length > 0) {
                currentDataSourcesRef.current = sources;

                // Update message with data sources
                setMessages(prev => {
                  const newMessages = [...prev];
                  const lastMsg = newMessages[newMessages.length - 1];
                  if (lastMsg && lastMsg.id === assistantMsgId) {
                    lastMsg.dataSources = sources;
                  }
                  return newMessages;
                });

                // Call onDataSources callback if provided
                if (onDataSources) {
                  onDataSources(sources);
                }

              }
              continue;
            }
          } catch (parseError) {
            console.warn('Failed to parse SSE data:', trimmedLine, parseError);
          }
        }
      }

      // Streaming complete
      setStatus('ready');

      // Call onFinish with the final message
      if (onFinish) {
        const finalMessage: ChatMessage = {
          id: assistantMsgId,
          role: 'assistant',
          content: accumulatedContent,
          parts: [{ type: 'text', text: accumulatedContent }],
          dataSources: currentDataSourcesRef.current,
        };
        await onFinish(finalMessage);
      }

    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Request was aborted');
        setStatus('ready');
        return;
      }

      const error = err instanceof Error ? err : new Error(String(err));
      console.error('Chat error:', error);
      setError(error);
      setStatus('error');

      if (onError) {
        onError(error);
      }

      // Remove the incomplete assistant message
      setMessages(prev => {
        const filtered = prev.filter(msg => msg.id !== assistantMsgId);
        return filtered;
      });

      // Set status back to ready after error
      setTimeout(() => setStatus('ready'), 1000);
    } finally {
      abortControllerRef.current = null;
    }
  }, [messages, status, api, headers, body, onFinish, onDataSources, onError]);

  const stop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setStatus('ready');
    }
  }, []);

  return {
    messages,
    setMessages,
    status,
    error,
    sendMessage,
    stop,
  };
}

