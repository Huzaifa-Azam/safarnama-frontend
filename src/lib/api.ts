// src/lib/api.ts
const API_URL = "https://imagistically-predegenerate-helga.ngrok-free.dev";

export interface ChatRequest {
  message: string;
  use_rag?: boolean;
}

export interface ChatResponse {
  response: string;
  model: string;
  time: number;
  rag_used: boolean;
}

export async function sendMessage(message: string, useRag: boolean = true): Promise<ChatResponse> {
  const response = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message, use_rag: useRag }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export async function checkHealth() {
  const response = await fetch(`${API_URL}/health`);
  return response.json();
}