import React from 'react';
import { MessageSquare, Trash2, Clock, Bot } from 'lucide-react';
import { Conversation } from '../../services/chatService';

interface ConversationListProps {
  conversations: Conversation[];
  currentConversationId?: number;
  onSelectConversation: (conversation: Conversation) => void;
  onDeleteConversation: (conversationId: number) => void;
}

const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  currentConversationId,
  onSelectConversation,
  onDeleteConversation
}) => {
  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getProviderIcon = (provider: string) => {
    switch (provider.toLowerCase()) {
      case 'openai':
        return <Bot className="h-4 w-4 text-green-600" />;
      case 'anthropic':
        return <Bot className="h-4 w-4 text-blue-600" />;
      default:
        return <Bot className="h-4 w-4 text-gray-600" />;
    }
  };

  const getProviderColor = (provider: string) => {
    switch (provider.toLowerCase()) {
      case 'openai':
        return 'bg-green-100 text-green-800';
      case 'anthropic':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center">
        <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No conversations</h3>
        <p className="mt-1 text-sm text-gray-500">
          Start a new chat to begin your conversation.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Conversations</h3>
      
      <div className="space-y-2">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            className={`group relative p-3 rounded-lg border cursor-pointer transition-all ${
              currentConversationId === conversation.id
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
            onClick={() => onSelectConversation(conversation)}
          >
            {/* Conversation Header */}
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center space-x-2">
                {getProviderIcon(conversation.provider)}
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getProviderColor(conversation.provider)}`}>
                  {conversation.provider}
                </span>
              </div>
              
              {/* Delete Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteConversation(conversation.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-opacity"
                title="Delete conversation"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Conversation Title */}
            <h4 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">
              {conversation.title || 'New conversation'}
            </h4>

            {/* Model Info */}
            <p className="text-xs text-gray-500 mb-2 font-mono">
              {conversation.model_name}
            </p>

            {/* Conversation Stats */}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <MessageSquare className="h-3 w-3" />
                <span>{conversation.messages?.length || 0} messages</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>{formatDate(conversation.updated_at)}</span>
              </div>
            </div>

            {/* Last Message Preview */}
            {conversation.messages && conversation.messages.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-600 line-clamp-2">
                  {conversation.messages[conversation.messages.length - 1].content}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConversationList;
