from fastapi import APIRouter, Depends
from app.services.llm_service import LLMService
from app.api.auth import get_current_user_dependency
from app.models.user import User

router = APIRouter()
llm_service = LLMService()

@router.get("/available")
async def get_available_models(
    current_user: User = Depends(get_current_user_dependency)
):
    """Get available LLM models from all configured providers."""
    
    try:
        models = llm_service.get_available_models()
        return {
            "models": models,
            "total_providers": len(models),
            "message": "Available models retrieved successfully"
        }
    except Exception as e:
        return {
            "models": {},
            "total_providers": 0,
            "message": f"Error retrieving models: {str(e)}"
        }

@router.get("/providers")
async def get_providers(
    current_user: User = Depends(get_current_user_dependency)
):
    """Get list of available LLM providers."""
    
    try:
        models = llm_service.get_available_models()
        providers = list(models.keys())
        
        return {
            "providers": providers,
            "total": len(providers),
            "message": "Providers retrieved successfully"
        }
    except Exception as e:
        return {
            "providers": [],
            "total": 0,
            "message": f"Error retrieving providers: {str(e)}"
        }
