from typing import List, Dict, Any, Optional
import openai
import anthropic
from app.core.config import settings
from app.schemas.chat import MessageCreate

class LLMService:
    def __init__(self):
        self.openai_client = None
        self.anthropic_client = None
        
        if settings.OPENAI_API_KEY:
            openai.api_key = settings.OPENAI_API_KEY
            self.openai_client = openai
        
        if settings.ANTHROPIC_API_KEY:
            self.anthropic_client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    
    async def generate_response(
        self,
        messages: List[Dict[str, str]],
        model_name: str,
        provider: str,
        system_prompt: Optional[str] = None
    ) -> Dict[str, Any]:
        """Generate a response from the specified LLM provider."""
        
        if provider == "openai":
            return await self._generate_openai_response(messages, model_name, system_prompt)
        elif provider == "anthropic":
            return await self._generate_anthropic_response(messages, model_name, system_prompt)
        else:
            raise ValueError(f"Unsupported provider: {provider}")
    
    async def _generate_openai_response(
        self,
        messages: List[Dict[str, str]],
        model_name: str,
        system_prompt: Optional[str] = None
    ) -> Dict[str, Any]:
        """Generate response using OpenAI API."""
        if not self.openai_client:
            raise ValueError("OpenAI API key not configured")
        
        # Prepare messages for OpenAI
        openai_messages = []
        if system_prompt:
            openai_messages.append({"role": "system", "content": system_prompt})
        
        openai_messages.extend(messages)
        
        try:
            response = await openai.ChatCompletion.acreate(
                model=model_name,
                messages=openai_messages,
                max_tokens=1000,
                temperature=0.7
            )
            
            return {
                "content": response.choices[0].message.content,
                "model": model_name,
                "provider": "openai",
                "usage": response.usage.dict() if response.usage else None
            }
        except Exception as e:
            raise Exception(f"OpenAI API error: {str(e)}")
    
    async def _generate_anthropic_response(
        self,
        messages: List[Dict[str, str]],
        model_name: str,
        system_prompt: Optional[str] = None
    ) -> Dict[str, Any]:
        """Generate response using Anthropic API."""
        if not self.anthropic_client:
            raise ValueError("Anthropic API key not configured")
        
        # Prepare messages for Anthropic
        prompt = ""
        if system_prompt:
            prompt += f"{system_prompt}\n\n"
        
        for message in messages:
            if message["role"] == "user":
                prompt += f"Human: {message['content']}\n"
            elif message["role"] == "assistant":
                prompt += f"Assistant: {message['content']}\n"
        
        prompt += "Assistant:"
        
        try:
            response = await self.anthropic_client.messages.create(
                model=model_name,
                max_tokens=1000,
                temperature=0.7,
                messages=[{"role": "user", "content": prompt}]
            )
            
            return {
                "content": response.content[0].text,
                "model": model_name,
                "provider": "anthropic",
                "usage": {
                    "input_tokens": response.usage.input_tokens,
                    "output_tokens": response.usage.output_tokens
                } if response.usage else None
            }
        except Exception as e:
            raise Exception(f"Anthropic API error: {str(e)}")
    
    def get_available_models(self) -> Dict[str, List[str]]:
        """Get available models for each provider."""
        models = {}
        
        if self.openai_client:
            models["openai"] = [
                "gpt-4",
                "gpt-4-turbo-preview",
                "gpt-3.5-turbo",
                "gpt-3.5-turbo-16k"
            ]
        
        if self.anthropic_client:
            models["anthropic"] = [
                "claude-3-opus-20240229",
                "claude-3-sonnet-20240229",
                "claude-3-haiku-20240307"
            ]
        
        return models
