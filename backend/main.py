from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uvicorn
from langchain_huggingface import HuggingFaceEndpoint, ChatHuggingFace

app = FastAPI(
    title="Safarnama.ai API",
    description="AI Travel Assistant API for Pakistan Tourism",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------
# Pydantic Models
# ----------------------
class Message(BaseModel):
    id: str
    role: str  # "user" or "assistant"
    content: str
    timestamp: Optional[datetime] = None

class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[Message]] = None

class ChatResponse(BaseModel):
    id: str
    role: str
    content: str
    timestamp: datetime

# ----------------------
# Initialize LLaMA 3.1 Instruct
# ----------------------
from dotenv import load_dotenv
import os
from langchain_huggingface import HuggingFaceEndpoint, ChatHuggingFace

load_dotenv(".env")

model = HuggingFaceEndpoint(
    repo_id="Qwen/Qwen2.5-7B-Instruct",
    task="text-generation",
    max_new_tokens=256,
    temperature=0.7
)

chat_model = ChatHuggingFace(llm=model)


# ----------------------
# AI Response Generator
# ----------------------
def generate_ai_response(user_input: str, conversation_history: Optional[List[Message]] = None) -> str:
    """
    Generate AI response using LLaMA 3.1 Instruct via LangChain.
    Supports conversation history.
    """
    messages_text = ""
    if conversation_history:
        for msg in conversation_history:
            role = "User" if msg.role == "user" else "AI"
            messages_text += f"{role}: {msg.content}\n"

    prompt = f"""
You are an AI travel assistant specialized in Pakistan tourism. 
Answer clearly, helpfully, and enthusiastically.

Conversation so far:
{messages_text}
User: {user_input}
AI:
"""
    response = chat_model.invoke(prompt)
    return response.content

# ----------------------
# API Endpoints
# ----------------------
@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "Welcome to Safarnama.ai API",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Chat endpoint: generates AI travel responses based on user message and conversation history.
    """
    try:
        if not request.message or not request.message.strip():
            raise HTTPException(status_code=400, detail="Message cannot be empty")
        
        # Generate AI response
        ai_content = generate_ai_response(request.message, request.conversation_history)
        
        # Create response object
        response = ChatResponse(
            id=str(int(datetime.now().timestamp() * 1000)),
            role="assistant",
            content=ai_content,
            timestamp=datetime.now()
        )
        
        return response
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing chat request: {str(e)}")

@app.get("/api/initial-message", response_model=ChatResponse)
async def get_initial_message():
    """
    Initial welcome message for chat interface.
    """
    initial_content = """# Welcome to Safarnama.ai! 🇵🇰

I'm your AI travel assistant, here to help you plan an unforgettable journey through Pakistan.

I can help you with:
- 📍 Destination recommendations
- 🗓️ Custom itinerary planning
- 🏨 Accommodation suggestions
- 🚗 Transportation options
- 💰 Budget planning
- 📋 Travel tips and safety advice

Try asking me:
- "Plan a 7-day trip to Northern Pakistan"
- "What's the best time to visit Hunza Valley?"
- "Suggest a budget-friendly itinerary for families"

How can I help you plan your Pakistani adventure today?"""

    return ChatResponse(
        id="1",
        role="assistant",
        content=initial_content,
        timestamp=datetime.now()
    )

# ----------------------
# Run server
# ----------------------
if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
