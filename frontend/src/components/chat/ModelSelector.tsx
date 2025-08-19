import React, { useState, useEffect } from 'react';
import { X, Check, Bot } from 'lucide-react';
import { chatService } from '../../services/chatService';

interface ModelSelectorProps {
  selectedModel: string;
  selectedProvider: string;
  onModelChange: (model: string) => void;
  onProviderChange: (provider: string) => void;
  onClose: () => void;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  selectedProvider,
  onModelChange,
  onProviderChange,
  onClose
}) => {
  const [availableModels, setAvailableModels] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAvailableModels();
  }, []);

  const loadAvailableModels = async () => {
    try {
      setLoading(true);
      const response = await chatService.getAvailableModels();
      setAvailableModels(response.models);
    } catch (err: any) {
      setError(err.message || 'Failed to load models');
    } finally {
      setLoading(false);
    }
  };

  const handleProviderChange = (provider: string) => {
    onProviderChange(provider);
    // Select first available model for the new provider
    const models = availableModels[provider];
    if (models && models.length > 0) {
      onModelChange(models[0]);
    }
  };

  const handleModelChange = (model: string) => {
    onModelChange(model);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Select Model</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Select Model</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Select Model</h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-6">
        {/* Provider Selection */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">AI Provider</h4>
          <div className="space-y-2">
            {Object.keys(availableModels).map((provider) => (
              <button
                key={provider}
                onClick={() => handleProviderChange(provider)}
                className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  selectedProvider === provider
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Bot className="h-5 w-5" />
                  <span className="capitalize font-medium">{provider}</span>
                </div>
                {selectedProvider === provider && (
                  <Check className="h-5 w-5 text-primary-600" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Model Selection */}
        {selectedProvider && availableModels[selectedProvider] && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Model</h4>
            <div className="space-y-2">
              {availableModels[selectedProvider].map((model) => (
                <button
                  key={model}
                  onClick={() => handleModelChange(model)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
                    selectedModel === model
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <span className="font-mono text-sm">{model}</span>
                  {selectedModel === model && (
                    <Check className="h-5 w-5 text-primary-600" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Model Information */}
        {selectedModel && (
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Selected Configuration</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <div><span className="font-medium">Provider:</span> {selectedProvider}</div>
              <div><span className="font-medium">Model:</span> {selectedModel}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModelSelector;
