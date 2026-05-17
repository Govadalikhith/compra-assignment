# Layout Agent – AI-Powered Design Assistant

🚀 **Live Frontend URL:** [https://layout-agent-frontend.onrender.com/](https://layout-agent-frontend.onrender.com/)  
🤖 **Live Backend API:** [https://layout-agent-backend-kqoi.onrender.com](https://layout-agent-backend-kqoi.onrender.com)  
📂 **GitHub Repository:** [https://github.com/Govadalikhith/compra-assignment](https://github.com/Govadalikhith/compra-assignment)

A full-stack application that lets you modify design layout JSON using natural language. Chat with a GPT-4o agent and watch your wireframe update in real time.

---

## ✨ Features

| Feature | Description |
|---|---|
| 💬 Chat Interface | Natural-language instructions with conversation history |
| 🔄 Live Wireframe | Instantly re-renders on every layout change |
| 📋 JSON Viewer | Syntax-highlighted, always-in-sync layout JSON |
| 🤖 AI Agent | GPT-4o with strong system prompt and follow-up context |
| 📐 Aspect Ratio | Switch between 1:1, 9:16, 16:9, 4:5 with one click |
| 🔒 Secure | API key lives only on the backend, never in the browser |

---

## 🗂 Project Structure

```
layout-agent/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx       # Nav bar with ratio switcher
│   │   │   ├── ChatPanel.jsx    # Chat container
│   │   │   ├── ChatMessage.jsx  # Single chat bubble
│   │   │   ├── ChatInput.jsx    # Auto-resize input + suggestions
│   │   │   ├── WireframePreview.jsx  # Live wireframe renderer
│   │   │   └── JsonViewer.jsx   # Syntax-highlighted JSON
│   │   ├── hooks/
│   │   │   └── useChat.js       # Chat state + API calls
│   │   ├── utils/
│   │   │   ├── api.js           # Axios API helper
│   │   │   └── layoutHelpers.js # Coordinate & transform utils
│   │   ├── data/
│   │   │   └── sampleLayout.js  # Default 1:1 ad creative
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                     # Node.js + Express backend
│   ├── routes/
│   │   └── chat.js             # POST /api/chat
│   ├── services/
│   │   └── openaiService.js    # OpenAI GPT-4o integration
│   ├── prompts/
│   │   └── systemPrompt.js     # AI system prompt
│   ├── utils/
│   │   └── layoutHelpers.js    # JSON validation & transforms
│   ├── index.js                # Express server entry
│   ├── .env.example
│   └── package.json
│
├── README.md
└── APPROACH.md
```

---

## 🚀 Quick Start

### 1. Prerequisites

- **Node.js** 18+ and **npm** 9+
- An **OpenAI API key** with GPT-4o access

### 2. Clone / open the project

```bash
cd layout-agent
```

### 3. Set up the backend

```bash
cd server
npm install
```

Copy the example env file and add your key:

```bash
copy .env.example .env
# Then open .env and set OPENAI_API_KEY=sk-...
```

Start the server:

```bash
npm run dev
# → Server running on http://localhost:3001
```

### 4. Set up the frontend (in a new terminal)

```bash
cd client
npm install
npm run dev
# → Vite dev server on http://localhost:5173
```

### 5. Open the app

Navigate to **http://localhost:5173** in your browser.

---

## 🎯 How to Use

1. The app loads with a default 1:1 ad creative layout.
2. Type a natural-language instruction in the chat box and press **Enter**.
3. The AI modifies the layout JSON and explains what it changed.
4. The **Wireframe Preview** and **JSON Viewer** update instantly.
5. Use the aspect-ratio buttons in the header to switch formats.
6. Click **Reset** to revert to the original layout.

### Example Instructions

```
Convert this design to 9:16
Make the headline smaller
Move the offer badge higher
Move the headline to the top
Keep the product large
Make it 16:9
```

The agent understands follow-up context:

```
User:    "Make the headline smaller"
Agent:   [reduces headline size]
User:    "Move it higher"
Agent:   [moves the headline – understands "it" = headline]
```

---

## 🔌 API Reference

### `POST /api/chat`

**Request:**
```json
{
  "message": "Make the headline smaller",
  "layout": { ...layoutJSON },
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

**Response:**
```json
{
  "explanation": "Reduced the headline font size from 96px to 64px.",
  "updatedLayout": { ...modifiedLayoutJSON }
}
```

---

## 🏗 Layout JSON Schema

```json
{
  "artboard": { "width": 1080, "height": 1080 },
  "rootNodes": ["background", "product", "headline", ...],
  "nodes": {
    "headline": {
      "id": "headline",
      "name": "headline",
      "type": "text",
      "x": 60, "y": 200, "width": 960, "height": 140,
      "nx": 0.056, "ny": 0.185, "nw": 0.889, "nh": 0.130,
      "text": "Summer Sale 2025",
      "fontSize": 96,
      "fontWeight": "bold",
      "color": "#ffffff"
    }
  }
}
```

**Normalised values** (`nx`, `ny`, `nw`, `nh`) are fractions of artboard dimensions.  
They are the **source of truth** when resizing the artboard.

---

## 🛡 Security

- The OpenAI API key is stored in `server/.env` – **never** committed to source control.
- The frontend proxies requests through Vite to the Express backend; the key is never exposed to the browser.
- A `.gitignore` file is recommended to exclude both `.env` files.

---

## 🧩 Extending the App

| Goal | Where to edit |
|---|---|
| Add a new aspect ratio | `client/src/utils/layoutHelpers.js` → `ASPECT_RATIOS` |
| Change the AI model | `server/services/openaiService.js` → `model` field |
| Add a new node type | `client/src/components/WireframePreview.jsx` → `WireframeNode` |
| Tune the AI behaviour | `server/prompts/systemPrompt.js` |
| Add more suggestions | `client/src/components/ChatInput.jsx` → `SUGGESTIONS` |
