import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Trash2, Plus, Settings } from 'lucide-react';
import { chatService, Message, Conversation, ChatRequest } from '../../services/chatService';
import { useAuth } from '../../contexts/AuthContext';
import ModelSelector from './ModelSelector';
import ConversationList from './ConversationList';
import MessageComponent from './MessageComponent';

const Chat: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [selectedModel, setSelectedModel] = useState('gpt-3.5-turbo');
  const [selectedProvider, setSelectedProvider] = useState('openai');
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showConversationList, setShowConversationList] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      const convos = await chatService.getConversations();
      setConversations(convos);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const startNewConversation = () => {
    setCurrentConversation(null);
    setMessages([]);
    setInputMessage('');
    setShowConversationList(false);
  };

  const selectConversation = async (conversation: Conversation) => {
    try {
      const fullConversation = await chatService.getConversation(conversation.id);
      setCurrentConversation(fullConversation);
      setMessages(fullConversation.messages);
      setSelectedModel(fullConversation.model_name);
      setSelectedProvider(fullConversation.provider);
      setShowConversationList(false);
    } catch (error) {
      console.error('Failed to load conversation:', error);
    }
  };

  const deleteConversation = async (conversationId: number) => {
    try {
      await chatService.deleteConversation(conversationId);
      await loadConversations();
      
      if (currentConversation?.id === conversationId) {
        startNewConversation();
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now(),
      content: inputMessage,
      role: 'user',
      created_at: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const chatRequest: ChatRequest = {
        message: userMessage.content,
        conversation_id: currentConversation?.id,
        model_name: selectedModel,
        provider: selectedProvider,
      };

      const response = await chatService.sendMessage(chatRequest);
      
      const assistantMessage: Message = {
        id: response.message_id,
        content: response.response,
        role: 'assistant',
        created_at: new Date().toISOString(),
        metadata: response.metadata,
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Update current conversation if it's new
      if (!currentConversation) {
        const newConversation: Conversation = {
          id: response.conversation_id,
          title: userMessage.content.substring(0, 50) + '...',
          model_name: selectedModel,
          provider: selectedProvider,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          messages: [userMessage, assistantMessage],
        };
        setCurrentConversation(newConversation);
        await loadConversations();
      }
    } catch (error: any) {
      console.error('Failed to send message:', error);
      // Add error message to chat
      const errorMessage: Message = {
        id: Date.now(),
        content: `Error: ${error.message || 'Failed to get response'}`,
        role: 'assistant',
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header with model selector and conversation controls */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowConversationList(!showConversationList)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Conversations</span>
          </button>
          
          <button
            onClick={startNewConversation}
            className="btn-secondary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>New Chat</span>
          </button>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowModelSelector(!showModelSelector)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Settings className="h-4 w-4" />
            <span>{selectedModel}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Conversation List Sidebar */}
        {showConversationList && (
          <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
            <ConversationList
              conversations={conversations}
              currentConversationId={currentConversation?.id}
              onSelectConversation={selectConversation}
              onDeleteConversation={deleteConversation}
            />
          </div>
        )}

        {/* Model Selector Sidebar */}
        {showModelSelector && (
          <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
            <ModelSelector
              selectedModel={selectedModel}
              selectedProvider={selectedProvider}
              onModelChange={setSelectedModel}
              onProviderChange={setSelectedProvider}
              onClose={() => setShowModelSelector(false)}
            />
          </div>
        )}

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <Bot className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No messages yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Start a conversation by typing a message below.
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <MessageComponent key={message.id} message={message} />
              ))
            )}
            
            {loading && (
              <div className="flex items-center space-x-2 text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600"></div>
                <span>AI is thinking...</span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex space-x-4">
              <div className="flex-1">
                <textarea
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message here..."
                  className="input-field resize-none"
                  rows={3}
                  disabled={loading}
                />
              </div>
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || loading}
                className="btn-primary self-end px-6 py-3 flex items-center space-x-2"
              >
                <Send className="h-4 w-4" />
                <span>Send</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
