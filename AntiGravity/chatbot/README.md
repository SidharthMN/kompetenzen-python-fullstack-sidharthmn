# AetherChat — AI Conversational Assistant

A ChatGPT-inspired web application built with:
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+), Bootstrap 5, Bootstrap Icons (`marked`, `DOMPurify`, `highlight.js`)
- **Client Persistence & Auth:** Browser `localStorage` + Web Crypto SHA-256 local authentication (zero external database dependencies)
- **Backend Orchestration:** n8n Webhooks (`WF-01` and `WF-04`)
- **AI Model:** Google Gemini API (`gemini-2.5-flash`)

---

## Project Structure

```text
chatbot/
├── index.html                              # Root redirect to ./frontend/index.html
├── PRD.md                                  # Product Requirements Document
├── README.md                               # Setup & deployment guide
├── .gitignore
├── frontend/
│   ├── index.html                          # Responsive Bootstrap 5 SPA shell
│   ├── css/
│   │   └── styles.css                      # Light/Dark tokens & component styles
│   └── js/
│       ├── theme-init.js                   # Zero-FOUC theme initialization
│       ├── config.example.js               # Public config template
│       ├── config.js                       # Public n8n webhook base URL
│       ├── state.js                        # Client state store
│       ├── auth.js                         # Local Web Crypto auth & guest session
│       ├── api.js                          # Fetch client for n8n + localStorage store
│       ├── utils.js                        # Pure validation & date grouping helpers
│       ├── markdown.js                     # Safe Markdown + Highlight.js + DOMPurify
│       ├── ui.js                           # DOM rendering & Bootstrap modal/toast helpers
│       └── app.js                          # Application entry point & event wiring
├── n8n/
│   ├── .env.example                        # Required n8n environment variables
│   ├── WF-01-Chat-Processing.json          # POST /webhook/chat -> Google Gemini API
│   └── WF-04-Global-Error-Handler.json     # Error Trigger normalization & secret stripping
└── tests/
    └── smoke.test.mjs                      # Automated utility & JSON workflow validation
```

---

## Setup Instructions

### 1. Run Frontend Immediately (Local or Offline Preview)
1. Serve the workspace over a static HTTP server:
   ```powershell
   npx serve frontend -l 5500
   ```
2. Open `http://localhost:5500`.
3. Create a local account or click **Continue as Guest**.
4. If n8n is not running yet, enable **Offline UI Preview Mode** under **Settings -> Backend & Info** (or click **Use Offline Preview** on the connection banner) to test the UI immediately.

### 2. Connect Live n8n + Google Gemini API
1. Obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/).
2. Configure n8n environment variables (see `n8n/.env.example`):
   - `GEMINI_API_KEY`
   - `CORS_ALLOWED_ORIGINS` (e.g., `http://localhost:5500`)
3. Import `n8n/WF-01-Chat-Processing.json` and `n8n/WF-04-Global-Error-Handler.json` into n8n.
4. Link `WF-04-Global-Error-Handler` as the Error Workflow for `WF-01`, and activate `WF-01`.
5. `N8N_CHAT_WEBHOOK_URL` in `frontend/js/config.js` is configured to `http://localhost:5678/webhook/a2619544-e003-4001-b0a9-0d95f8c4a903` (and can also be updated in **Settings -> Backend & Info**).

### 3. Run Verification Tests
```powershell
node --test tests/smoke.test.mjs
```
