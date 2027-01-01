# SafarNama.AI

A travel assistant for people planning trips in Pakistan. This repository contains the React web interface and a FastAPI chat example from our three-person final-year project at FAST-NUCES.

## My contribution

I built three components in a research notebook. [Read the annotated Python excerpts](notebooks/SafarNama-reference.ipynb) to see how I generated training examples, indexed travel records and routed questions. The notebook is a read-only reference.

- **Query routing.** A rule-based router selects pretrained Gemma 2 2B IT for short factual questions and Qwen2.5-7B-Instruct for longer requests or itinerary planning. For example, a request mentioning “3 days” goes to Qwen.
- **Fine-tuning.** I built a LoRA fine-tuning workflow for Qwen2.5-7B-Instruct with 4-bit model loading. The data preparation step generated 4,091 training examples.
- **Travel search.** I used all-MiniLM-L6-v2 embeddings and FAISS to index 853 destinations and 3,192 hotels. I tested retrieval separately. The final notebook chat loop did not pass the retrieved records into the model prompt.

For our presentation, we used a separate Llama backend hosted through Groq and connected the frontend via ngrok. The original training environment, model weights and presentation backend are outside this repository.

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
