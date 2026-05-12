# Safarnama.ai Backend API

FastAPI backend for the Safarnama.ai travel assistant chat functionality.

## Setup

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the server:**
   ```bash
   python main.py
   ```
   
   Or using uvicorn directly:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

3. **API will be available at:**
   - http://localhost:8000
   - API docs: http://localhost:8000/docs
   - Alternative docs: http://localhost:8000/redoc

## API Endpoints

### `GET /`
Health check endpoint

### `GET /health`
Health check endpoint

### `GET /api/initial-message`
Returns the initial welcome message for the chat interface.

### `POST /api/chat`
Main chat endpoint that processes user messages.

**Request Body:**
```json
{
  "message": "Plan a 7-day trip to Northern Pakistan",
  "conversation_history": [] // Optional
}
```

**Response:**
```json
{
  "id": "1234567890",
  "role": "assistant",
  "content": "## Response content...",
  "timestamp": "2024-01-01T12:00:00"
}
```

## CORS Configuration

The API is configured to accept requests from:
- http://localhost:5173 (Vite default)
- http://localhost:3000 (Alternative React port)

To add more origins, update the `allow_origins` list in `main.py`.

## AI Integration

Currently, the `generate_ai_response()` function uses rule-based responses. To integrate with actual AI services:

1. **OpenAI:**
   ```python
   from openai import OpenAI
   client = OpenAI(api_key="your-key")
   # Use client.chat.completions.create()
   ```

2. **Anthropic Claude:**
   ```python
   from anthropic import Anthropic
   client = Anthropic(api_key="your-key")
   # Use client.messages.create()
   ```

3. **Local LLM (Ollama, etc.):**
   ```python
   import requests
   # Make requests to local LLM API
   ```

## Environment Variables

Create a `.env` file for sensitive configuration:
```
API_KEY=your-api-key-here
DATABASE_URL=your-database-url
```

Install `python-dotenv` and load in `main.py`:
```python
from dotenv import load_dotenv
load_dotenv()
```
