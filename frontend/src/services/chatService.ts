import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface Message {
  id: number;
  content: string;
  role: string;
  created_at: string;
  metadata?: any;
}

export interface Conversation {
  id: number;
  title?: string;
  model_name: string;
  provider: string;
  created_at: string;
  updated_at: string;
  messages: Message[];
}

export interface ChatRequest {
  message: string;
  conversation_id?: number;
  model_name: string;
  provider: string;
  system_prompt?: string;
}

export interface ChatResponse {
  response: string;
  conversation_id: number;
  message_id: number;
  metadata?: any;
}

export interface AvailableModels {
  models: Record<string, string[]>;
  total_providers: number;
  message: string;
}

class ChatService {
  async sendMessage(chatRequest: ChatRequest): Promise<ChatResponse> {
    try {
      const response = await api.post<ChatResponse>('/api/chat/send', chatRequest);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      throw new Error('Failed to send message. Please try again.');
    }
  }

  async getConversations(): Promise<Conversation[]> {
    try {
      const response = await api.get<Conversation[]>('/api/chat/conversations');
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to fetch conversations');
    }
  }

  async getConversation(conversationId: number): Promise<Conversation> {
    try {
      const response = await api.get<Conversation>(`/api/chat/conversations/${conversationId}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to fetch conversation');
    }
  }

  async deleteConversation(conversationId: number): Promise<void> {
    try {
      await api.delete(`/api/chat/conversations/${conversationId}`);
    } catch (error: any) {
      throw new Error('Failed to delete conversation');
    }
  }

  async getChatHistory(conversationId: number): Promise<Message[]> {
    try {
      const response = await api.get<Message[]>(`/api/chat/history?conversation_id=${conversationId}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to fetch chat history');
    }
  }

  async getAvailableModels(): Promise<AvailableModels> {
    try {
      const response = await api.get<AvailableModels>('/api/models/available');
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to fetch available models');
    }
  }

  async getProviders(): Promise<{ providers: string[]; total: number; message: string }> {
    try {
      const response = await api.get('/api/models/providers');
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to fetch providers');
    }
  }
}

export const chatService = new ChatService();
