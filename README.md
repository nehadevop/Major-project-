# EcoSort AI

Interactive Recycling Assistant built for a college HCI/project-based learning demo. The app accepts an image, sends it through a LangChain multi-agent pipeline powered by Google's Gemini multimodal model, and returns a disposal recommendation with explainable output.

## Stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js + Express + Multer
- Agent Framework: LangChain
- AI Model Integration: `@langchain/google-genai` with Google Gemini
- Model: `gemini-3-flash-preview`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and add your Google AI Studio API key:

```bash
cp .env.example .env
```

3. Start the app:

```bash
npm run dev
```

4. Open `http://localhost:3000`

## Environment Variables

- `GOOGLE_API_KEY`: Preferred API key variable for the LangChain Google integration
- `GEMINI_API_KEY`: Also supported as a fallback alias
- `GEMINI_MODEL`: Defaults to `gemini-3-flash-preview`
- `PORT`: Defaults to `3000`

## Main Demo Features

- Drag-and-drop waste image upload
- Webcam capture for live classification
- Gemini-powered image understanding
- Recycling bin recommendation
- Confidence meter and explainable reasoning
- Real LangChain coordinator agent with specialist subagents as tools
- Critic agent for confidence calibration and review
- Animated AI pipeline stages for the analysis flow
- LangChain orchestration trace shown in the UI
- Circularity score, contamination risk, and reuse suggestion
- Recent scan history stored in the browser for comparison
- HCI-focused explainer cards that highlight usability and explainability

## Agentic Architecture

The backend no longer uses one flat prompt. It uses a coordinating LangChain agent that calls four specialist subagents:

- Vision Agent
- Sorting Agent
- Education Agent
- Critic Agent

This follows LangChain's documented subagent pattern, where a main agent coordinates subagents as tools.

## Official References Used

- Gemini API docs: https://ai.google.dev/gemini-api/docs
- Image understanding: https://ai.google.dev/gemini-api/docs/image-understanding
- Models: https://ai.google.dev/gemini-api/docs/models
- LangChain overview: https://docs.langchain.com/oss/javascript/langchain/overview
- LangChain agents: https://docs.langchain.com/oss/javascript/langchain/agents
- LangChain multi-agent: https://docs.langchain.com/oss/javascript/langchain/multi-agent
- LangChain structured output: https://docs.langchain.com/oss/javascript/langchain/structured-output
- LangChain Google integration docs: https://docs.langchain.com/oss/javascript/integrations/chat/google
- Installed package used in this project: `@langchain/google-genai`
