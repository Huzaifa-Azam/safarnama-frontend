# SafarNama.AI

A travel assistant for people planning trips in Pakistan. This repository contains the React web interface and a FastAPI chat example from our three-person final-year project at FAST-NUCES.

## My contribution

I fine-tuned Qwen-14B and Gemma-2B and implemented retrieval-augmented generation (RAG) for Pakistan-specific travel guidance. The fine-tuning scripts, model weights and full retrieval pipeline are outside this repository.

## Explore the web app

From the repository root with Node.js and npm installed, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Start with the [landing page](src/pages/Index.tsx), [weather view](src/pages/Weather.tsx) and [chat interface](src/pages/Chat.tsx).

## Connecting chat

The [chat page](src/pages/Chat.tsx) sends requests to a fixed external tunnel at `/chat`. The [sample backend](backend/main.py) exposes `POST /api/chat` and `GET /health`. Starting the web app alone does not connect these two components.

For a local integration, point the client at a backend you control and check that the request and response fields match before sending messages. Avoid sending personal travel details to the original tunnel.

See the [backend notes](backend/README.md) for the server layout. The Python entry point also imports `langchain-huggingface` and `python-dotenv`, which are missing from the [requirements file](backend/requirements.txt). Model access depends on the Hugging Face configuration.
