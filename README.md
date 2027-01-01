# SafarNama.AI

A travel assistant for people planning trips in Pakistan. This repository contains the React web interface and a FastAPI chat example from our three-person final-year project at FAST-NUCES.

## What I built

- **Model fine-tuning.** I generated 4,091 training examples from travel data our team collected and fine-tuned Qwen2.5-7B-Instruct with LoRA and 4-bit model loading. I saved the trained adapters for reuse and set up Gemma 2 2B IT for inference on simpler questions.
- **Retrieval for RAG.** I embedded 853 destinations and 3,192 hotels with all-MiniLM-L6-v2 and built separate FAISS indexes. My context builder retrieves up to five destinations and three hotels for a query. I tested retrieval separately from the final notebook chat loop, which generates answers without the retrieved context.
- **Frontend and backend integration.** I connected the [React chat interface](src/pages/Chat.tsx) to our presentation backend through ngrok. We used a Llama model served by Groq for the presentation because the local models gave inconsistent answers in our tests.
- **Query routing.** I wrote the rules that choose between Gemma and Qwen in the research prototype. “Where is Hunza?” goes to Gemma, while “Plan 3 days in Hunza” goes to Qwen.

[Explore the research notebook](notebooks/SafarNama-reference.ipynb) for the data preparation, retrieval, training, and routing code. [Try the interactive router](https://huzaifa-azam.github.io/#work) to see how a question selects a model. The demo runs in your browser with both models offline.

The repository includes selected notebook excerpts and a sample FastAPI service. The model weights, private datasets, and presentation backend are outside this repository.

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
