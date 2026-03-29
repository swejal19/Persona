# 🤖 Aria – AI Avatar Assistant

A full-stack, hackathon-ready AI avatar web app with voice I/O, personality modes, sentiment detection, and animated avatar. Built with React + Node.js/Express + OpenAI/HuggingFace.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🧠 AI Chat | GPT-3.5/4 or HuggingFace LLM with context memory (last 10 messages) |
| 🎤 Voice Input | Web Speech API (STT) — microphone button in UI |
| 🔊 Text-to-Speech | Browser SpeechSynthesis (free) or ElevenLabs (premium) |
| 🎭 Avatar | Animated canvas avatar with talking/idle states |
| 🎭 Personality Modes | Friendly, Professional, Gen-Z — dynamically changes LLM prompt |
| 😊 Sentiment Detection | Basic sentiment analysis of user messages |
| ⚡ Context Memory | Last 10 messages passed as context to LLM |
| 🛡️ Error Handling | Graceful fallbacks for API failures |
| 💬 Typing Indicator | "Aria is thinking..." animation |
| 📱 Responsive | Mobile-friendly (avatar hidden on small screens) |

---

## 🗂️ Project Structure

```
ai-avatar-assistant/
├── backend/
│   ├── controllers/
│   │   └── chatController.js     # Request handling + validation
│   ├── services/
│   │   └── aiService.js          # OpenAI / HuggingFace API calls
│   ├── routes/
│   │   └── chat.js               # Express routes
│   ├── middleware/
│   │   └── errorHandler.js       # Centralized error handling
│   ├── server.js                 # Express app entry point
│   ├── .env.example              # Environment variable template
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Avatar.js             # Animated canvas avatar
│   │   │   ├── ChatInput.js          # Input + mic button
│   │   │   ├── MessageBubble.js      # Chat bubbles with meta
│   │   │   └── PersonalitySelector.js # Mode toggle UI
│   │   ├── context/
│   │   │   └── ChatContext.js        # Global state (useReducer)
│   │   ├── hooks/
│   │   │   └── useSpeechRecognition.js # STT hook
│   │   ├── utils/
│   │   │   ├── api.js                # Backend API calls
│   │   │   └── speech.js             # TTS utilities
│   │   ├── App.js                    # Main app + chat logic
│   │   ├── App.css                   # Styles + animations
│   │   └── index.js                  # React entry point
│   ├── .env.example
│   └── package.json
│
├── package.json                  # Root scripts for running both
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+ and npm
- An OpenAI API key (or HuggingFace API key)

---

### Step 1 — Clone & Install

```bash
# Clone the repo
git clone https://github.com/yourname/ai-avatar-assistant.git
cd ai-avatar-assistant

# Install all dependencies
npm run install:all
```

Or manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

---

### Step 2 — Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Choose your AI provider
AI_PROVIDER=openai          # 'openai' or 'huggingface'

# OpenAI (recommended)
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-3.5-turbo  # or gpt-4, gpt-4o

# HuggingFace (free alternative)
HUGGINGFACE_API_KEY=hf_your-key-here
HF_MODEL=mistralai/Mistral-7B-Instruct-v0.1
```

---

### Step 3 — Configure Frontend Environment

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_AVATAR_NAME=Aria

# TTS: 'browser' (free) or 'elevenlabs' (premium)
REACT_APP_TTS_PROVIDER=browser

# Optional ElevenLabs
REACT_APP_ELEVENLABS_API_KEY=your-key-here
REACT_APP_ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
```

---

### Step 4 — Run the App

**Option A — Run separately (recommended for dev):**
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm start
```

**Option B — Run together from root:**
```bash
npm run dev
```

Open **http://localhost:3000** 🎉

---

## 🔌 API Reference

### `POST /api/chat`

Send a user message and receive an AI response.

**Request body:**
```json
{
  "message": "What is quantum computing?",
  "personality": "friendly",
  "history": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hi! How can I help?" }
  ]
}
```

**Response:**
```json
{
  "response": "Quantum computing is...",
  "sentiment": "neutral",
  "personality": "friendly",
  "responseTime": 842,
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Error response:**
```json
{
  "error": "AI service temporarily unavailable.",
  "fallback": "I'm having trouble connecting to my brain right now. Please try again!"
}
```

---

### `GET /api/personalities`

Get available personality modes.

**Response:**
```json
{
  "personalities": [
    { "id": "friendly", "label": "Friendly Assistant", "emoji": "😊" },
    { "id": "professional", "label": "Professional Mentor", "emoji": "💼" },
    { "id": "genz", "label": "Gen-Z Mode", "emoji": "🔥" }
  ]
}
```

---

## 🤖 AI Provider Setup

### OpenAI (Recommended)
1. Go to [platform.openai.com](https://platform.openai.com)
2. Create API key under **API Keys**
3. Set `OPENAI_API_KEY=sk-...` in `backend/.env`
4. Set `AI_PROVIDER=openai`

### HuggingFace (Free Tier Available)
1. Go to [huggingface.co](https://huggingface.co)
2. Create account → Settings → Access Tokens
3. Set `HUGGINGFACE_API_KEY=hf_...` in `backend/.env`
4. Set `AI_PROVIDER=huggingface`
5. Choose a model e.g. `mistralai/Mistral-7B-Instruct-v0.1`

### ElevenLabs TTS (Optional, Premium Voice)
1. Go to [elevenlabs.io](https://elevenlabs.io)
2. Create account → Profile → API Key
3. Set keys in `frontend/.env`
4. Set `REACT_APP_TTS_PROVIDER=elevenlabs`

---

## 🎙️ Browser Permissions

For voice input to work:
- Allow microphone access when prompted by the browser
- Use Chrome or Edge for best Web Speech API support
- Firefox has limited STT support

---

## 🧪 Bonus Features Implemented

- ✅ Sentiment detection (positive/negative/neutral) on user messages
- ✅ "AI thinking..." animation with bouncing dots
- ✅ Typing animation (slide-in messages)
- ✅ Response metadata (click any message to see sentiment, response time, timestamp)
- ✅ Context memory (last 10 messages)
- ✅ Rate limiting on backend (100 req / 15 min)
- ✅ Avatar color-codes to personality mode

---

## 🔧 Customization Tips

| What | Where | How |
|---|---|---|
| Avatar emoji | `Avatar.js` | Change `SENTIMENT_EXPRESSIONS` |
| Personality prompts | `aiService.js` | Edit `PERSONALITY_PROMPTS` |
| Context window size | `aiService.js` | Change `MAX_CONTEXT_MESSAGES` |
| Voice speed/pitch | `speech.js` | Edit `utterance.rate` / `utterance.pitch` |
| Accent colors | `App.js` | Edit `ACCENT_COLORS` |
| Welcome messages | `App.js` | Edit `WELCOME_MESSAGES` |

---

## 🏆 Hackathon Tips

1. **Demo flow:** Switch personality modes live — the personality change is instant and dramatic
2. **Voice wow factor:** Use the mic button for voice input during demo — very impressive
3. **Sentiment display:** Click a message during demo to show the metadata panel
4. **Swap to GPT-4:** Change `OPENAI_MODEL=gpt-4` for better responses if budget allows

---

## 📄 License

MIT — free to use, modify, and distribute.
