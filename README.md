# Heaven AI-Assisted Mental Wellness

A sophisticated, personalized mental wellness application built with React, Vite, Tailwind CSS, and powered by an AI (OpenAI/Gemini) backend for deep emotional analysis and actionable health suggestions.

## Features

- **Daily Check-ins**: Log your mood, energy, sleep, and stressors tracking patterns over time.
- **Smart Health Assistant**: Advanced natural language chat interface mapping queries against your personalized historic context and heuristics.
- **CBT Guided Journaling**: Engage in Cognitive Behavioral Therapy prompts with semantic sentence extraction via AI.
- **Automated AI Insights**: The dashboard presents daily summarized actions tailored accurately to detect low sleep/mood strings and anxiety spikes.
- **Firebase Authentication Cloud Storage**: Your entries synchronize globally, instantly securely.

## Tech Stack

- **Frontend**: React (Vite.js)
- **Styling**: Tailwind CSS & Framer Motion
- **Services**: Local Heuristics processing + OpenAI Hybrid NLP integration
- **Backend/DB**: Firebase Authentication & Firestore Database
- **Hosting / Deploy**: Docker, Node.js Express Server, Procfile

## Getting Started Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/PHANTOM0825/heaven.git
   cd heaven
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env` and configure your API keys.
   ```bash
   cp .env.example .env
   ```
   You will need to provide your Firebase config keys and an `OPENAI_API_KEY`.

4. **Start Development Server:**
   ```bash
   npm run dev
   ```

## Deployment Platform Guidelines

The application is structured to easily deploy on Render, Railway, Heroku, or via Docker containers.

### Option 1: Render / Railway (Web Service)
1. Link your GitHub repository.
2. Select **Node.js** as the runtime.
3. Build Command: `npm install && npm run build`
4. Start Command: `npm start`
5. Map all the `.env.example` variables in the platform's Environment Variables menu.

### Option 2: Render (Static Site)
If you prefer not to use the Node server, you can deploy this purely as a frontend:
1. Build Command: `npm install && npm run build`
2. Publish Directory: `dist`
3. Configure URL rewrite rules to point `/*` to `/index.html` to enable React Router.

### Option 3: Docker Deployment
A multi-stage `Dockerfile` has been included optimized for size and production deployments.
1. **Build image**: 
   ```bash
   docker build -t heaven-mental-wellness .
   ```
2. **Run container**:
   ```bash
   docker run -p 3000:3000 --env-file .env heaven-mental-wellness
   ```

### Architecture Details
- `/services/aiService.js`: Wraps LLM context. Included fallback heuristic capabilities if timeouts occur or keys are omitted. 
- `/server.js`: Lightweight `Express` web process bundled to serve the compiled `./dist/` assets to meet standard unified web app setups on most modern PaaS platforms.
