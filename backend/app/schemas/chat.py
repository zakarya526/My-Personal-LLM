from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class MessageCreate(BaseModel):
    content: str
    role: str = "user"
    conversation_id: Optional[int] = None
    model_name: Optional[str] = None
    provider: Optional[str] = None

class MessageResponse(BaseModel):
    id: int
    content: str
    role: str
    created_at: datetime
    metadata: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True

class ConversationCreate(BaseModel):
    title: Optional[str] = None
    model_name: str
    provider: str

class ConversationResponse(BaseModel):
    id: int
    title: Optional[str]
    model_name: str
    provider: str
    created_at: datetime
    updated_at: datetime
    messages: List[MessageResponse] = []
    
    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None
    model_name: str = "gpt-3.5-turbo"
    provider: str = "openai"
    system_prompt: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    conversation_id: int
    message_id: int
    metadata: Optional[Dict[str, Any]] = None
