# Product Requirements Document (PRD): AetherChat — AI Conversational Assistant

**Document Version:** 1.0.0  
**Status:** Finalized Blueprint (Pre-Implementation)  
**Target Workspace:** `D:\SIDSOID\python\AntiGravity\chatbot`  
**Prepared By:** Senior Product Manager & Technical Architect  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision and Objectives](#2-product-vision-and-objectives)
3. [Problem Statement](#3-problem-statement)
4. [Target Users and User Personas](#4-target-users-and-user-personas)
5. [Product Scope](#5-product-scope)
6. [Functional Requirements](#6-functional-requirements)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [User Stories](#8-user-stories)
9. [User Journey and User Flows](#9-user-journey-and-user-flows)
10. [UI/UX Specifications](#10-uiux-specifications)
11. [Technical Architecture](#11-technical-architecture)
12. [System Architecture Diagram](#12-system-architecture-diagram)
13. [n8n Workflow Specifications](#13-n8n-workflow-specifications)
14. [API Documentation](#14-api-documentation)
15. [Database Schema](#15-database-schema)
16. [Entity Relationship Diagram](#16-entity-relationship-diagram)
17. [Security Architecture](#17-security-architecture)
18. [Performance Requirements](#18-performance-requirements)
19. [Error Handling Strategy](#19-error-handling-strategy)
20. [Testing Strategy](#20-testing-strategy)
21. [Deployment Strategy](#21-deployment-strategy)
22. [MVP Development Phases](#22-mvp-development-phases)
23. [Acceptance Criteria](#23-acceptance-criteria)
24. [Risks and Mitigation](#24-risks-and-mitigation)
25. [Future Roadmap](#25-future-roadmap)

---

## 1. Executive Summary

**AetherChat** is a web-based AI conversational assistant modeled on modern multi-turn chat workspaces (inspired by ChatGPT without replicating proprietary branding). It enables authenticated users to hold context-aware conversations with Google Gemini, manage multiple persistent chat threads, edit and regenerate messages, provide response feedback, and customize their workspace experience (light/dark themes and profile controls).

The platform uses a deliberately modular, low-overhead, and strictly constrained technology stack:
- **Frontend:** Static single-page web application built with **HTML5, CSS3, Vanilla JavaScript (ES6+ modules), Bootstrap 5, and Bootstrap Icons**, plus lightweight utility libraries (`marked`, `DOMPurify`, `highlight.js`, and `@supabase/supabase-js`)—with zero frontend UI frameworks (no React, Vue, Angular, or Next.js).
- **Backend Orchestration:** **n8n** serves as the sole backend orchestration layer via Webhook triggers, HTTP Request nodes, Code/Set nodes, and structured error workflows—with no custom Node.js/Express, Django, or Flask server.
- **AI Engine:** **Google Gemini API** (`gemini-2.5-flash` as the default MVP model) accessed exclusively from n8n so API credentials never touch the browser.
- **Database & Authentication:** **Supabase** (PostgreSQL + Row Level Security + Supabase Auth), selected after a structured architectural comparison against Firebase.

This document serves as the single source of truth for engineering, UX design, workflow implementation, QA verification, and deployment.

---

## 2. Product Vision and Objectives

### 2.1 Product Vision
Deliver a fast, distraction-free, secure, and extensible AI chat workspace where individuals can ask questions, write and debug code, brainstorm ideas, and organize long-term conversation history across devices—built on an open, workflow-orchestrated architecture that makes swapping AI models or adding future tools effortless.

### 2.2 Product Objectives & Success Metrics

| Objective | Measurable Key Result (MVP Target) |
| :--- | :--- |
| **Seamless Conversational UX** | Time from page load to interactive chat prompt < 1.5s; end-to-end AI round-trip < 4.0s (p50) for standard prompts. |
| **Reliable Persistence & Isolation** | 100% of messages persisted in PostgreSQL with strict user-level RLS isolation (`0` cross-tenant leaks). |
| **Rich Content Readability** | 100% of Markdown structures (headings, lists, tables, inline code, fenced code blocks) rendered safely and sanitized against XSS. |
| **Zero Secret Exposure** | `0` Gemini API keys or privileged database service keys stored in frontend source, LocalStorage, or browser network payloads. |
| **Architectural Extensibility** | Adding a new Gemini model or external provider requires updating only n8n workflow configuration and model metadata, with zero frontend rewrites. |

---

## 3. Problem Statement

Developers, students, analysts, and knowledge workers frequently rely on conversational AI tools, yet many custom or self-hosted chat interfaces suffer from one or more critical flaws:
1. **Ephemeral State:** Simple prototype wrappers lose chat history on page refresh or lack multi-thread management.
2. **Insecure Credential Handling:** Client-side wrappers often embed LLM API keys in browser JavaScript, exposing them to theft and quota abuse.
3. **Heavy Backend Maintenance:** Building and maintaining custom Express/FastAPI backends just to proxy LLM calls, manage context windows, and format responses slows iteration.
4. **Poor Formatting & Interaction Controls:** Many minimal interfaces render raw text instead of formatted Markdown with syntax-highlighted, copyable code blocks, and lack edit/regenerate/feedback loops.

**AetherChat** solves these problems by combining a polished, framework-free Bootstrap 5 frontend with visual n8n backend workflows, enterprise-grade Supabase PostgreSQL persistence/auth, and Google Gemini intelligence.

---

## 4. Target Users and User Personas

### Persona 1: Maya — Software Engineer ("The Technical Builder")
- **Profile:** Full-stack developer working across Python, SQL, and JavaScript.
- **Needs:** Clean code block rendering with syntax highlighting and one-click copy, ability to edit an earlier prompt when requirements change, multi-turn debugging context, and dark mode for extended sessions.
- **Pain Points:** Losing snippet context across tabs; poorly formatted code blocks without copy buttons.

### Persona 2: Arjun — University Researcher & Student ("The Deep Learner")
- **Profile:** Graduate student drafting literature summaries, math explanations, and study guides.
- **Needs:** Organized sidebar of separate conversations per subject, automatic meaningful titles, reliable persistence across laptop and mobile tablet, and thumbs-up/down feedback tracking.
- **Pain Points:** Cluttered UIs and losing long study threads when switching devices.

### Persona 3: Elena — Product Operations Specialist ("The Everyday Professional")
- **Profile:** Non-technical professional using AI for emails, meeting summaries, and structured checklists.
- **Needs:** Welcoming onboarding screen with starter prompt cards, intuitive layout, clear error messages if a request fails, and simple account/data deletion controls.
- **Pain Points:** Intimidating developer-centric tools and confusing authentication flows.

---

## 5. Product Scope

### 5.1 In-Scope (MVP v1.0)
- Email/password authentication (Register, Login, Logout, session refresh) via Supabase Auth.
- Responsive ChatGPT-inspired UI (desktop persistent sidebar, tablet/mobile offcanvas drawer).
- Welcome screen with suggested prompt cards when no conversation is active.
- Multi-turn AI conversation powered by Google Gemini via n8n webhooks, retaining database-backed context window history.
- Auto-creation of conversations and auto-generation of conversation titles from the first user message.
- Full conversation management: create, list (paginated), load, switch, rename, and delete.
- Message interactions: copy AI response, regenerate AI response, edit user message (truncating/deactivating downstream turns and regenerating), thumbs-up/thumbs-down feedback, timestamps.
- Safe Markdown rendering (headings, lists, blockquotes, tables, inline code, syntax-highlighted code blocks with copy button).
- User Settings modal: profile display/name update, Light/Dark theme toggle (persisted in database + cached locally for instant FOUC-free boot), clear all conversation history, delete account, AI model info, and app info.

### 5.2 Out-of-Scope (Post-MVP / Future Roadmap)
- Real-time token streaming (SSE / WebSockets) — *MVP uses request/response JSON with loading indicator.*
- File/PDF uploads and document analysis (RAG / vector embeddings).
- Image upload / multimodal vision inputs or image generation.
- Voice input (Speech-to-Text) and voice output (Text-to-Speech).
- Multi-provider model switching UI (e.g., OpenAI/Anthropic alongside Gemini).
- Live web search grounding / tool-calling agents.
- Custom AI personas / system prompt builder per conversation.
- Public read-only chat sharing links and Markdown/JSON/PDF conversation exports.

---

## 6. Functional Requirements

### A. Chat Interface (`FR-UI`)
- **FR-UI-01:** Application MUST render a two-pane layout on desktop (`>= 992px`): a fixed-width collapsible left sidebar (`280px`) and a fluid main chat area.
- **FR-UI-02:** On tablet and mobile (`< 992px`), the sidebar MUST collapse into a Bootstrap 5 Offcanvas slide-over drawer triggered by a top-bar menu button.
- **FR-UI-03:** Sidebar MUST include: App logo/name, "New Chat" button, chronological grouped conversation list (*Today*, *Yesterday*, *Previous 7 Days*, *Older*), per-conversation action menu (Rename, Delete), and a bottom User Profile & Settings trigger.
- **FR-UI-04:** Main chat area MUST include: Top navigation bar (mobile menu toggle, active conversation title, active AI model badge, quick theme toggle), scrollable message viewport (or Welcome Screen when no conversation is selected), and a pinned bottom message composer.
- **FR-UI-05:** Message composer MUST feature an auto-resizing `<textarea>` (min 1 row / `44px`, max `200px` with internal scroll), a Send button (disabled when empty or while awaiting response), and keyboard handling where `Enter` submits the message and `Shift + Enter` inserts a newline.
- **FR-UI-06:** Viewport MUST auto-scroll smoothly to the bottom when a user sends a message, when a loading indicator appears, and when the AI response renders.
- **FR-UI-07:** User messages and AI assistant messages MUST have distinct visual styling, alignment/containers, role avatars/badges, and clear spacing.

### B. AI Conversation (`FR-CHAT`)
- **FR-CHAT-01:** When the user submits a non-empty prompt (trimmed length `1` to `8,000` characters), the frontend validates input, renders the user message optimistically (or immediately upon submission state), shows a typing/thinking indicator, and sends a `POST` request to the n8n Chat webhook.
- **FR-CHAT-02:** n8n MUST authenticate the user JWT, retrieve up to the last `20` active messages (within token budget) for the conversation, append the new prompt, call Google Gemini API, persist both messages, and return a structured JSON payload.
- **FR-CHAT-03:** Multi-turn context MUST be maintained across messages within the same conversation so follow-up questions accurately reference earlier turns.
- **FR-CHAT-04:** Long AI responses (up to Gemini output limits, e.g., `4,096`–`8,192` tokens) MUST render without clipping, preserving vertical scrolling and code block horizontal scrolling.
- **FR-CHAT-05:** If the n8n or Gemini request fails (timeout, rate limit, network loss, safety block), the UI MUST replace the loading indicator with a clear, actionable inline error banner and a "Retry" option without losing the user's unsent/failed prompt.

### C. Conversation Management (`FR-CONV`)
- **FR-CONV-01:** Submitting a message from the Welcome Screen (no active `conversation_id`) MUST automatically create a new conversation in PostgreSQL.
- **FR-CONV-02:** On conversation creation, n8n MUST generate a clean initial title derived from the first user message (whitespace-normalized, Markdown stripped, truncated cleanly at word boundary to max `60` characters + ellipsis if longer).
- **FR-CONV-03:** Users MUST be able to load any existing conversation from the sidebar; clicking a conversation fetches its active messages in chronological order (`sequence_number ASC`).
- **FR-CONV-04:** Users MUST be able to switch seamlessly between conversations; switching aborts/ignores stale in-flight UI updates or locks switching safely with clear state handling.
- **FR-CONV-05:** Users MUST be able to rename any owned conversation inline or via modal (`1`–`100` characters).
- **FR-CONV-06:** Users MUST be able to delete any owned conversation after a confirmation prompt; deletion removes it from the sidebar immediately and permanently deletes (or cascades) its messages and feedback.
- **FR-CONV-07:** Clicking "New Chat" MUST clear the active conversation state and display the Welcome Screen with suggested prompt cards.
- **FR-CONV-08:** All messages MUST preserve strict insertion order (`sequence_number`) and UTC ISO-8601 timestamps displayed in the user's local timezone.

### D. Message Interaction (`FR-MSG`)
- **FR-MSG-01 (Copy Response):** Every AI message MUST have a "Copy" button that copies the raw Markdown/plain text of the response to `navigator.clipboard` and temporarily updates the icon/tooltip to "Copied!".
- **FR-MSG-02 (Regenerate Response):** The latest AI message in a conversation MUST offer a "Regenerate" button. Triggering it calls the n8n Chat webhook in `regenerate` mode, deactivating the previous assistant message, re-querying Gemini with the prior context, persisting the new assistant message, and rendering it.
- **FR-MSG-03 (Edit User Message):** Submitted user messages MUST offer an "Edit" button. Saving an edit updates the user message text (`is_edited = true`), deactivates all downstream messages (`sequence_number > edited_seq`) in the thread, calls Gemini with context up to and including the edited message, and persists + renders the new AI response.
- **FR-MSG-04 (Feedback):** Every AI message MUST provide Thumbs-Up (`1`) and Thumbs-Down (`-1`) toggle buttons. Clicking sends feedback to n8n (`POST /webhook/messages/feedback`), persists it in `message_feedback`, and highlights the active selection (clicking the active button again clears/removes feedback).
- **FR-MSG-05 (Timestamps):** Hovering or viewing message metadata MUST show formatted timestamps (e.g., `11:42 AM` or `Dec 16, 11:42 AM`).
- **FR-MSG-06 (Markdown & Code Copy):** AI responses MUST render headings (`h1`–`h6`), bold/italic, ordered/unordered lists, tables, blockquotes, links (`target="_blank" rel="noopener noreferrer"`), inline code, and fenced code blocks with language labels and a per-block "Copy code" button.

### E. User Authentication (`FR-AUTH`)
- **FR-AUTH-01 (Platform Recommendation):** **Supabase Auth** is recommended over Firebase Authentication (full evaluation in [Section 11.4](#114-database--authentication-technology-evaluation-supabase-vs-firebase)).
- **FR-AUTH-02 (Registration):** Users can register with Email, Password (min 8 chars, complexity feedback), and Display Name.
- **FR-AUTH-03 (Login):** Users can log in with Email and Password; invalid credentials display a generic, non-enumerating error message.
- **FR-AUTH-04 (Logout):** Users can log out from the profile/settings menu, revoking the Supabase session, clearing cached user state from `localStorage`/`sessionStorage`, and redirecting to the Auth screen.
- **FR-AUTH-05 (Session Management):** Supabase Auth issues a short-lived JWT `access_token` (1 hour default) and `refresh_token` with automatic silent refresh. Unauthenticated users cannot access the chat workspace.
- **FR-AUTH-06 (Data Isolation):** Every API call to n8n MUST carry `Authorization: Bearer <access_token>`. Users can only read, modify, or delete their own conversations, messages, preferences, and profile.

### F. Settings (`FR-SET`)
- **FR-SET-01 (Profile Management):** Users can view their email (read-only in MVP) and update their Display Name (`1`–`60` chars).
- **FR-SET-02 (Theme Switching):** Users can switch between `light`, `dark`, and `system` themes. Theme changes apply immediately via Bootstrap 5.3 `data-bs-theme` attribute, cache in `localStorage` (`aether_theme`) to prevent flash of unstyled content on reload, and persist to `user_preferences` via n8n.
- **FR-SET-03 (Clear History):** Users can delete all their conversations via a confirmation modal requiring explicit confirmation ("Clear All").
- **FR-SET-04 (Delete Account):** Users can permanently delete their account via a high-friction confirmation modal (typing `"DELETE"`). n8n executes server-side deletion via Supabase Admin API, cascading all user data.
- **FR-SET-05 (AI Model Info):** Settings modal displays the active AI engine (`Google Gemini 2.5 Flash`), context window limit, and capabilities summary.
- **FR-SET-06 (Application Info):** Settings modal displays application name, version (`v1.0.0 MVP`), architecture stack note, and privacy disclaimer.

---

## 7. Non-Functional Requirements

| Category | ID | Requirement |
| :--- | :--- | :--- |
| **Performance** | `NFR-PERF-01` | Initial static asset load < 1.5s on standard 4G/broadband; Lighthouse Performance >= 90. |
| **Performance** | `NFR-PERF-02` | Conversation list retrieval < 500ms; message history load < 600ms (p95). |
| **Reliability** | `NFR-REL-01` | n8n workflows MUST handle upstream Gemini timeouts (45s threshold) and return deterministic JSON errors without crashing. |
| **Security** | `NFR-SEC-01` | 100% HTTPS in production; zero secrets in frontend code; strict DOMPurify sanitization on all rendered HTML. |
| **Security** | `NFR-SEC-02` | Database Row Level Security (RLS) enabled on all user tables in Supabase as defense-in-depth alongside n8n JWT verification. |
| **Accessibility** | `NFR-A11Y-01` | WCAG 2.1 Level AA compliance: keyboard navigation, ARIA live regions for AI replies, focus trapping in modals, `>= 4.5:1` text contrast. |
| **Compatibility** | `NFR-COMP-01` | Latest 2 versions of Chrome, Edge, Firefox, and Safari on Windows, macOS, iOS, and Android. |
| **Maintainability** | `NFR-MAINT-01` | Frontend organized into clean ES6 modules (`api.js`, `auth.js`, `state.js`, `ui.js`, `markdown.js`, `app.js`); n8n workflows exported as version-controlled JSON files. |

---

## 8. User Stories

1. **US-01 (Onboarding & Auth):** *As a new user*, I want to create an account and log in securely so that my conversations are private and accessible across sessions.
2. **US-02 (Quick Start):** *As a first-time user*, I want to see example prompt cards on the welcome screen so that I can start a useful conversation with one click.
3. **US-03 (Multi-Turn Chat):** *As a user*, I want to ask follow-up questions without repeating earlier context so that the AI responds naturally like a continuous conversation.
4. **US-04 (Code Assistance):** *As a developer*, I want code snippets formatted with syntax highlighting and a copy button so that I can use them immediately in my editor.
5. **US-05 (Thread Organization):** *As a regular user*, I want conversations auto-titled, saved, and listed in the sidebar so I can return to past topics anytime.
6. **US-06 (Manage History):** *As a user*, I want to rename or delete specific conversations so my workspace stays tidy.
7. **US-07 (Edit & Retry):** *As a user*, I want to edit a previous prompt or regenerate an AI answer so I can refine results without starting over.
8. **US-08 (Feedback):** *As a user*, I want to click thumbs-up or thumbs-down on responses so my satisfaction signals are recorded.
9. **US-09 (Personalization & Control):** *As a user*, I want to switch between light and dark mode, clear my chat history, or delete my account whenever I choose.

---

## 9. User Journey and User Flows

### 9.1 First-Time User & Chat Submission Flow

```mermaid
flowchart TD
    A["User visits App URL"] --> B{"Valid Supabase Session?"}
    B -- No --> C["Render Auth View (Login / Register)"]
    C --> D["User submits Email & Password"]
    D --> E["Supabase Auth issues JWT"]
    E --> F["Call n8n GET /webhook/user/bootstrap"]
    B -- Yes --> F
    F --> G["Load Profile, Preferences & Sidebar Conversations"]
    G --> H["Apply Theme & Render Welcome Screen"]
    H --> I["User clicks Suggested Prompt or types Message + Enter"]
    I --> J["Frontend validates input & shows User Bubble + Loading State"]
    J --> K["POST /webhook/chat with Bearer JWT"]
    K --> L{"n8n & Gemini Success?"}
    L -- Yes --> M["Render Sanitized Markdown AI Response + Update Sidebar Title"]
    L -- No --> N["Display Inline Error Banner + Retry Button"]
```

### 9.2 Edit User Message & Regenerate Flow

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> EditingUserMessage : User clicks Edit icon
    EditingUserMessage --> Idle : User clicks Cancel
    EditingUserMessage --> SubmittingEdit : User saves edited text
    SubmittingEdit --> GeneratingResponse : n8n deactivates downstream turns & calls Gemini
    Idle --> RegeneratingResponse : User clicks Regenerate on latest AI turn
    RegeneratingResponse --> GeneratingResponse : n8n deactivates latest AI turn & calls Gemini
    GeneratingResponse --> Idle : New AI response persisted & rendered
    GeneratingResponse --> ErrorState : Upstream API / Timeout error
    ErrorState --> Idle : User dismisses or retries
```

---

## 10. UI/UX Specifications

### 10.1 Design Principles
- **Clarity Over Chrome:** Minimize borders, unnecessary icons, and decorative clutter; prioritize message readability (`65ch`–`75ch` optimal reading measure).
- **Calm, Modern Aesthetic:** Neutral slate/zinc surfaces with a crisp indigo/teal accent (`#4F46E5` / `#6366F1`), soft `1px` hairline borders, subtle elevation, and `12px`–`16px` rounded message bubbles.
- **Immediate Feedback:** Optimistic user message placement, smooth animated typing indicator, clear button states, and subtle toast notifications for copy/rename/delete actions.

### 10.2 Color Palette & Design Tokens

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-app` | `#FFFFFF` | `#0F1117` | Main chat canvas background |
| `--bg-sidebar` | `#F8FAFC` | `#161922` | Sidebar & card surface |
| `--bg-user-bubble` | `#EEF2FF` | `#252A3D` | User message container |
| `--bg-ai-bubble` | `#FFFFFF` | `#161922` | Assistant message surface |
| `--bg-composer` | `#FFFFFF` | `#1C202B` | Bottom input pill container |
| `--text-primary` | `#0F172A` | `#F1F5F9` | Primary headings & body text |
| `--text-secondary` | `#64748B` | `#94A3B8` | Timestamps, placeholders, metadata |
| `--border-subtle` | `#E2E8F0` | `#2A3040` | Dividers, card & input borders |
| `--accent-primary` | `#4F46E5` | `#6366F1` | Primary CTA, Send button, active focus |
| `--danger` | `#DC2626` | `#EF4444` | Delete actions & error banners |

### 10.3 Typography
- **UI Font Stack:** `'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- **Monospace Code Stack:** `'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
- **Scale:** Base body `15px` (`0.9375rem`), line-height `1.6`; code blocks `13.5px`; sidebar items `14px`; timestamps `12px`.

### 10.4 Component Hierarchy

```text
AppRoot (#app)
├── AuthView (#auth-view) [visible when unauthenticated]
│   ├── BrandHeader
│   ├── AuthTabs (Login / Sign Up)
│   └── AuthForm (Email, Password, DisplayName, Submit, AlertBanner)
└── WorkspaceView (#workspace-view) [visible when authenticated]
    ├── Sidebar (Desktop fixed 280px / Mobile Bootstrap Offcanvas)
    │   ├── SidebarHeader (Logo + New Chat Button + Close Drawer btn on mobile)
    │   ├── ConversationSearchInput (optional client filter on loaded list)
    │   ├── ConversationList (Grouped: Today, Yesterday, Previous 7 Days, Older)
    │   │   └── ConversationItem (Title, Active highlight, Dropdown: Rename / Delete)
    │   └── SidebarFooter (User Avatar Initials, Display Name, Settings Modal Trigger, Logout)
    └── MainChatPanel
        ├── TopNavbar (Mobile Drawer Toggle, Active Title, Model Pill, Theme Toggle)
        ├── ChatScrollViewport
        │   ├── WelcomeScreen [when activeConversationId === null]
        │   │   ├── WelcomeHero (Greeting + Short Capability Subtitle)
        │   │   └── SuggestedPromptGrid (4 responsive Bootstrap cards)
        │   └── MessageThread [when messages exist]
        │       ├── UserMessageRow (Avatar, Bubble, Edit Button, Timestamp)
        │       ├── AssistantMessageRow (AI Badge, Sanitized Markdown Body, Action Bar: Copy / Regenerate / ThumbsUp / ThumbsDown, Timestamp)
        │       ├── TypingIndicatorRow (Animated 3-dot pulse while awaiting AI)
        │       └── InlineErrorBanner (Error message + Retry button)
        └── ComposerContainer
            ├── AutoResizeTextarea (Placeholder, Enter/Shift+Enter)
            ├── CharacterCounter (visible > 6000 chars, max 8000)
            └── SendButton (Bootstrap primary icon button)
    └── Modals (Bootstrap 5 Modals)
        ├── SettingsModal (Tabs: General/Theme, Profile, Data & Account, About/Model Info)
        ├── RenameConversationModal
        └── ConfirmActionModal (Delete Conversation / Clear History / Delete Account)
```

### 10.5 Responsive Breakpoints (Bootstrap 5)
- **Desktop (`>= 992px` / `lg+`):** Fixed `280px` sidebar + fluid chat area (messages centered in a `max-width: 820px` inner container). Sidebar collapsible via header toggle.
- **Tablet (`768px`–`991px` / `md`):** Sidebar hidden behind Offcanvas drawer; 2x2 grid for Welcome Screen prompt cards.
- **Mobile (`< 768px` / `sm`–`xs`):** Offcanvas drawer; 1-column stack for prompt cards; full-width composer with `env(safe-area-inset-bottom)` padding; touch targets `>= 44x44px`.

### 10.6 Interaction States & Accessibility
- **States:** `Default`, `Hover`, `Focus-visible` (2px accent outline), `Disabled`, `Loading` (spinner on buttons / skeleton rows on conversation fetch), `Empty`, and `Error`.
- **Accessibility (WCAG 2.1 AA):**
  - Semantic landmarks: `<aside>` for sidebar, `<nav>` for top bar, `<main>` for chat area, `<footer>` / `<form>` for composer.
  - `aria-live="polite"` on message list container so screen readers announce incoming AI responses.
  - `aria-label` on all icon-only buttons (Send, Copy, Regenerate, Edit, Thumbs Up/Down, Theme Toggle, Menu).
  - Keyboard shortcuts: `Ctrl/Cmd + Shift + O` (New Chat), `Escape` (Close active modal or cancel message edit).

---

## 11. Technical Architecture

### 11.1 Component Responsibilities

1. **Frontend (HTML5 / CSS3 / Vanilla ES6+ / Bootstrap 5):**
   - Renders UI views, manages client-side routing between Auth and Workspace states, and maintains ephemeral UI state (active conversation ID, theme cache, loading/error states).
   - Executes Supabase Auth operations (`signUp`, `signInWithPassword`, `signOut`, `getSession`) using `@supabase/supabase-js` and the public `SUPABASE_ANON_KEY`.
   - Sends authenticated `fetch()` requests (`Authorization: Bearer <jwt>`) to n8n webhooks for all chat, conversation, feedback, profile, and preference operations.
   - Parses Markdown with `marked`, highlights code blocks with `highlight.js`, and strictly sanitizes HTML with `DOMPurify` before DOM insertion.
   - **Never** stores `GEMINI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY`.

2. **n8n (Backend Orchestration Engine):**
   - Exposes secured Webhook endpoints for chat processing, conversation CRUD, message interactions, user bootstrap/preferences, and account deletion.
   - Validates incoming request schemas, sizes, and payloads.
   - Verifies user identity on every request by calling Supabase Auth (`GET /auth/v1/user`) with the caller's Bearer JWT—never trusting client-supplied `user_id` values.
   - Queries and writes to Supabase PostgreSQL via HTTP Request nodes (PostgREST with user JWT + `apikey`, or `service_role` strictly for admin operations like account deletion).
   - Constructs Gemini API payloads (system instruction + chronological context window + current prompt), invokes Google Gemini REST API using encrypted n8n Credentials, extracts response text & token usage, persists messages, and returns clean JSON.
   - Normalizes all failures through a dedicated Error Handling workflow.

3. **Google Gemini API (AI Inference Layer):**
   - Statelessly generates natural-language/code responses via `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`.
   - Receives `systemInstruction`, multi-turn `contents` array (`role: "user" | "model"`), `generationConfig`, and `safetySettings`.
   - Abstracted inside n8n so switching to `gemini-2.5-pro` or adding another LLM provider only affects n8n configuration.

4. **Supabase Auth (Identity & Session Layer):**
   - Handles user registration, password hashing (bcrypt), email/password login, JWT issuance (`access_token` + `refresh_token`), token refresh, and account deletion via Admin API.

5. **Supabase PostgreSQL (Persistence Layer):**
   - Stores `user_profiles`, `user_preferences`, `conversations`, `messages`, and `message_feedback` with strict foreign keys, cascading deletes, indexes, and Row Level Security (RLS) policies.

### 11.2 Key Architectural Decisions & Assumptions
- **Assumption 1 (Non-Streaming MVP):** n8n Webhook + `Respond to Webhook` nodes return complete JSON payloads rather than Server-Sent Events (SSE), as n8n's standard webhook response model is synchronous JSON. This aligns with Section 11 (Streaming is explicitly post-MVP).
- **Assumption 2 (Bootstrap 5 + Utility Libraries vs. Frameworks):** Using `marked`, `DOMPurify`, `highlight.js`, and `@supabase/supabase-js` via ESM/CDN with Subresource Integrity (SRI) adheres strictly to "no React, Angular, Vue, Next.js, or other frontend frameworks" while guaranteeing production-grade XSS protection and reliable JWT refresh.
- **Assumption 3 (n8n Version):** Assumes n8n v1.50+ (Cloud or self-hosted Docker) supporting dynamic webhook path parameters (`conversations/:id`), `Respond to Webhook` node, and `Error Trigger` workflows.

### 11.3 Security Justification: Why Supabase `ANON_KEY` Is Safe in Frontend vs. Secrets
In Supabase's architecture, `SUPABASE_ANON_KEY` is an intentionally public project identifier paired with `Authorization: Bearer <user_jwt>` and PostgreSQL Row Level Security (`auth.uid() = user_id`). Even if inspected in browser DevTools, an attacker cannot read another user's rows or invoke privileged admin operations without a valid user JWT. Conversely, `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` grant unrestricted billing/admin access and therefore exist **only** inside n8n's encrypted credential vault.

### 11.4 Database & Authentication Technology Evaluation: Supabase vs. Firebase

| Evaluation Criterion | **Supabase (PostgreSQL + Supabase Auth)** | **Firebase (Firestore + Firebase Auth)** |
| :--- | :--- | :--- |
| **Data Model Fit** | **Excellent.** Conversations -> Messages -> Feedback are strictly relational (`1:N`), requiring ordered sequences, foreign keys, and `ON DELETE CASCADE`. | **Moderate.** NoSQL document model requires manual subcollection fan-out deletions when deleting conversations or users. |
| **n8n Integration** | **Native & Seamless.** n8n provides first-class Supabase/Postgres nodes AND straightforward PostgREST HTTP Request integration with JWT forwarding. | **Complex.** Firestore REST API requires OAuth2 service-account token signing or verbose typed JSON wrappers (`stringValue`, `integerValue`). |
| **Security & Isolation** | **PostgreSQL RLS.** Enforces `auth.uid() = user_id` directly in the database engine even when accessed via PostgREST. | **Firestore Rules.** Expressive, but server-side Admin REST bypasses rules completely, putting 100% of isolation burden on workflow code. |
| **Query & Pagination** | Native SQL `ORDER BY`, `LIMIT/OFFSET` or keyset pagination, full-text search readiness, and `pgvector` ready for future RAG. | Limited composite query indexes; requires external vector extensions for RAG. |
| **Free Tier & Cost** | 50,000 MAUs, 500 MB Postgres DB, 5 GB egress, unlimited API calls (pauses after 7 days inactivity on free tier). | 50,000 MAUs, 1 GiB Firestore, strict daily read/write caps (50k reads / 20k writes per day). |
| **Verdict** | **RECOMMENDED** | Not Recommended for this stack |

---

## 12. System Architecture Diagram

### 12.1 High-Level Component & Communication Architecture

```mermaid
flowchart LR
    subgraph Browser["Client Browser (HTML5 / CSS3 / Vanilla JS / Bootstrap 5)"]
        UI["UI & Markdown Renderer (marked + DOMPurify)"]
        AuthClient["Supabase Auth JS Client"]
        FetchAPI["Fetch API Client"]
    end

    subgraph Supabase["Supabase Platform"]
        SupaAuth["Supabase Auth (JWT Issuer & Verifier)"]
        SupaDB[("Supabase PostgreSQL (RLS Enabled)")]
    end

    subgraph N8N["n8n Orchestration Backend"]
        WH["n8n Webhook Endpoints"]
        AuthVerify["JWT Verification Sub-Flow"]
        Logic["Context Builder & Formatter"]
        ErrWF["Global Error Handler Workflow"]
    end

    subgraph AI["External AI Service"]
        Gemini["Google Gemini API (generativelanguage.googleapis.com)"]
    end

    AuthClient -- "1. SignUp / Login / Refresh" --> SupaAuth
    SupaAuth -- "2. JWT Access & Refresh Tokens" --> AuthClient
    UI --> FetchAPI
    FetchAPI -- "3. HTTPS Request + Bearer JWT" --> WH
    WH --> AuthVerify
    AuthVerify -- "4. Verify JWT (/auth/v1/user)" --> SupaAuth
    AuthVerify --> Logic
    Logic -- "5. Read/Write Data (User JWT / RLS)" --> SupaDB
    Logic -- "6. HTTPS POST + Gemini API Key" --> Gemini
    Gemini -- "7. AI Response JSON" --> Logic
    Logic -- "8. Formatted JSON Response" --> FetchAPI
    WH -. "On Unhandled Failure" .-> ErrWF
```

### 12.2 End-to-End 12-Step Chat Request Sequence

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend (Vanilla JS)
    participant N8N as n8n Chat Workflow
    participant Auth as Supabase Auth
    participant DB as Supabase PostgreSQL
    participant Gem as Google Gemini API

    U->>FE: 1. Enters message & presses Enter
    FE->>FE: 2. Validates non-empty (1..8000 chars), shows loading state
    FE->>N8N: 3. POST /webhook/chat (Bearer JWT, conversation_id, message)
    N8N->>N8N: 4. Validates payload schema & mode
    N8N->>Auth: 4b. GET /auth/v1/user (verify JWT -> extract user_id)
    Auth-->>N8N: 200 OK (authoritative user_id)
    N8N->>DB: 5. Create conversation if null; fetch last 20 active messages
    DB-->>N8N: Conversation & message history
    N8N->>N8N: 6. Build Gemini systemInstruction + contents[] array
    N8N->>Gem: 7. POST /v1beta/models/gemini-2.5-flash:generateContent
    Gem-->>N8N: 8. Generated response + usageMetadata
    N8N->>N8N: 9. Extract text, handle finishReason, format output
    N8N->>DB: 10. Persist user message & assistant message
    DB-->>N8N: Persisted rows with IDs & timestamps
    N8N-->>FE: 11. 200 OK JSON (conversation, user_message, assistant_message)
    FE->>FE: 12. Sanitize Markdown (DOMPurify), highlight code, scroll to bottom
```

---

## 13. n8n Workflow Specifications

> **Architectural Rule:** Every workflow MUST attach a **JWT Verification** step (sub-workflow or reusable HTTP Request node calling `GET {{SUPABASE_URL}}/auth/v1/user`) before accessing data. Any `401` from Supabase Auth immediately short-circuits to a `401 Unauthorized` webhook response.

### 13.1 Workflow 1: Chat Message Processing (`WF-01-Chat-Processing`)
- **Purpose:** Handles new chat messages, response regeneration, and user message editing with downstream truncation.
- **Trigger:** Webhook Node (`POST /webhook/chat`, Response Mode: `Using 'Respond to Webhook' Node`, Timeout: `60s`).
- **Input Payload:**
  ```json
  {
    "action": "send | edit | regenerate",
    "conversation_id": "uuid-or-null",
    "message_id": "uuid-or-null",
    "content": "string (required for send and edit)"
  }
  ```
- **Required Nodes:**
  1. `Webhook` (`POST /webhook/chat`)
  2. `Code` (Validate headers, `action`, `content` length `1..8000`, UUID formats)
  3. `HTTP Request` (Verify JWT via Supabase `GET /auth/v1/user` -> extract `user_id`)
  4. `IF` (Check auth valid; else `Respond to Webhook` `401`)
  5. `Switch` (`action`: `send` | `edit` | `regenerate`)
  6. `HTTP Request` / `Postgres` (Fetch conversation ownership; if `send` and `conversation_id == null`, insert new `conversations` row with auto-generated title; if `edit`, verify `message_id` belongs to `user_id` & `role == 'user'`, update content + `is_edited = true`, set `is_active = false` on messages with `sequence_number > target_seq`; if `regenerate`, verify `message_id` is latest active `assistant` turn, set `is_active = false` on it)
  7. `HTTP Request` (Fetch last `20` active messages `ORDER BY sequence_number ASC`)
  8. `Code` (Map DB `assistant` -> Gemini `model`; enforce ~12,000-token / 48,000-char context budget; construct Gemini request body)
  9. `HTTP Request` (Call Google Gemini API `POST .../generateContent` using `x-goog-api-key` credential, timeout `45000ms`, retry on `429`/`503` max 1x or fail gracefully)
  10. `Code` (Validate `candidates[0].content.parts[0].text`, inspect `finishReason` for `SAFETY`/`MAX_TOKENS`)
  11. `HTTP Request` (Persist new `user` message if `send` and new `assistant` message; update `conversations.updated_at`)
  12. `Respond to Webhook` (`200 OK` JSON)
- **Output Payload:** Returns conversation metadata, persisted `user_message` (when applicable), and `assistant_message` (see [Section 14.3](#143-chat-endpoints)).
- **Error Conditions:** `400` (empty/oversized message, invalid action), `401` (expired/invalid JWT), `403/404` (conversation not found or not owned), `429` (Gemini rate limit), `502/504` (Gemini error or timeout).

### 13.2 Workflow 2: Conversation Management (`WF-02-Conversation-Management`)
- **Purpose:** CRUD for conversations, paginated history loading, and message feedback submission.
- **Trigger:** Webhook Nodes (6 dedicated endpoints, Response Mode: `Using 'Respond to Webhook' Node`):
  1. `GET /webhook/conversations` — Paginated list (`?limit=30&offset=0`)
  2. `POST /webhook/conversations` — Explicit conversation creation
  3. `GET /webhook/conversations/:id` — Fetch conversation metadata + active messages (`?limit=50&before_seq=...`)
  4. `PATCH /webhook/conversations/:id` — Rename conversation
  5. `DELETE /webhook/conversations/:id` — Hard-delete conversation (cascades messages & feedback)
  6. `POST /webhook/messages/:id/feedback` — Upsert/remove thumbs-up/down feedback
- **Input Payload:**
  - `POST /webhook/conversations`: `{ "title": "optional string (1..100 chars)" }`
  - `PATCH /webhook/conversations/:id`: `{ "title": "string (1..100 chars)" }`
  - `POST /webhook/messages/:id/feedback`: `{ "rating": 1 | -1 | 0 }`
  - `GET`/`DELETE`: Path `:id` UUID + optional `limit`/`offset`/`before_seq` query params.
- **Processing Logic:** Verify JWT via Supabase Auth, validate UUID/body constraints, execute PostgREST query against `conversations`, `messages` (`is_active=true`), or `message_feedback` forwarding the user's `Bearer` JWT so PostgreSQL RLS enforces isolation, and verify non-empty results on single-resource mutations.
- **Required Nodes:** `Webhook` -> `HTTP Request` (Verify JWT via `/auth/v1/user`) -> `Code` (Validate path UUID & query/body params) -> `HTTP Request` (Supabase PostgREST with user's `Authorization: Bearer <jwt>`) -> `IF` (Empty array check on `GET/PATCH/DELETE` -> `404`) -> `Respond to Webhook`.
- **Output Payload:** Standardized `{ "success": true, "data": ... }` JSON object matching the endpoint schema in [Section 14.4](#144-conversation--feedback-endpoints).
- **Error Conditions:** `400` (invalid UUID, invalid rating, or title > 100 chars), `401` (unauthorized), `404` (conversation/message does not exist or belongs to another user).

### 13.3 Workflow 3: User Management (`WF-03-User-Management`)
- **Purpose:** Bootstraps user profile & preferences upon login, updates profile/preferences, clears all history, and executes full account deletion.
- **Trigger:** Webhook Nodes (5 endpoints, Response Mode: `Using 'Respond to Webhook' Node`):
  1. `GET /webhook/user/bootstrap` — Returns `user_profile` and `user_preferences` (auto-creating default rows if first login).
  2. `PATCH /webhook/user/profile` — Updates `display_name`.
  3. `PATCH /webhook/user/preferences` — Updates `theme` (`light` | `dark` | `system`).
  4. `DELETE /webhook/user/conversations` — Clears all conversations for the authenticated user.
  5. `DELETE /webhook/user/account` — Permanently deletes the authenticated user from Supabase Auth + DB.
- **Input Payload:**
  - `PATCH /webhook/user/profile`: `{ "display_name": "string (1..60 chars)" }`
  - `PATCH /webhook/user/preferences`: `{ "theme": "light | dark | system" }`
  - `DELETE /webhook/user/conversations`: `{ "confirm": "CLEAR_ALL" }`
  - `DELETE /webhook/user/account`: `{ "confirm": "DELETE" }`
- **Processing Logic:** Verify JWT via `/auth/v1/user`, validate payload/confirmation strings, upsert/patch `user_profiles` or `user_preferences` via PostgREST with user JWT, or invoke Supabase Admin API (`DELETE {{SUPABASE_URL}}/auth/v1/admin/users/{{user_id}}`) using `SUPABASE_SERVICE_ROLE_KEY` for account deletion (cascading all DB rows).
- **Required Nodes:** `Webhook` -> `HTTP Request` (Verify JWT) -> `Code` (Validate input & confirmation keyword) -> `HTTP Request` (PostgREST or Supabase Admin API) -> `Respond to Webhook`.
- **Output Payload:** `{ "success": true, "data": { "profile": {...}, "preferences": {...} } }` for bootstrap/updates, or `{ "success": true, "data": { "cleared": true } }` / `{ "success": true, "data": { "account_deleted": true } }`.
- **Error Conditions:** `400` (invalid theme enum, invalid display name, or missing confirmation keyword), `401` (invalid JWT), `500` (Supabase Admin failure).

### 13.4 Workflow 4: Error Handling (`WF-04-Global-Error-Handler`)
- **Purpose:** Centralized error capture, structured logging, sanitization (no stack traces or API keys leaked), and consistent JSON error formatting.
- **Trigger:** `Error Trigger` node (linked as Error Workflow in Workflows 1–3) + inline `On Error -> Continue (using error output)` branches on HTTP Request nodes.
- **Input Payload:** Internal n8n execution error context (`execution.id`, `workflow.name`, `error.message`, upstream HTTP status code, and node metadata).
- **Processing Logic:**
  1. Inspect error source (`Gemini API`, `Supabase DB`, `Auth`, `Validation`, `Timeout`).
  2. Map upstream status codes (`429` -> `RATE_LIMITED`, `408/504` -> `AI_TIMEOUT`, `5xx` -> `UPSTREAM_UNAVAILABLE`, `401` -> `UNAUTHORIZED`).
  3. Strip sensitive headers (`x-goog-api-key`, `apikey`, `Authorization`) before logging execution metadata.
  4. Return standardized JSON error payload (see [Section 14.5](#145-standardized-error-format)).
- **Required Nodes:** `Error Trigger` -> `Code` (Classify error, strip secrets, map HTTP status & user-safe message) -> `Respond to Webhook` (when triggered inline) / structured log sink.
- **Output Payload:** Standardized error envelope `{ "success": false, "error": { "code", "message", "retryable", "request_id" } }`.
- **Error Conditions:** Fallback catch-all returns `500 INTERNAL_ERROR` with a generic retryable message if an unrecognized exception occurs.

---

## 14. API Documentation

> **Note on n8n Routing:** All endpoints live under the configured n8n webhook base URL (e.g., `https://n8n.yourdomain.com/webhook/...`). Every endpoint requires `Authorization: Bearer <supabase_access_token>` and `Content-Type: application/json` (for requests with bodies).

### 14.1 Endpoint Summary

| Method | Endpoint | Workflow | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/webhook/chat` | `WF-01` | Send message, edit user message, or regenerate AI response |
| `GET` | `/webhook/conversations` | `WF-02` | List user's conversations (paginated, sorted by `updated_at DESC`) |
| `POST` | `/webhook/conversations` | `WF-02` | Create a blank conversation (optional) |
| `GET` | `/webhook/conversations/:id` | `WF-02` | Retrieve conversation metadata and active messages |
| `PATCH` | `/webhook/conversations/:id` | `WF-02` | Rename conversation title |
| `DELETE` | `/webhook/conversations/:id` | `WF-02` | Delete a conversation and its messages |
| `POST` | `/webhook/messages/:id/feedback` | `WF-02` | Submit or clear thumbs-up/down feedback |
| `GET` | `/webhook/user/bootstrap` | `WF-03` | Fetch/initialize user profile & preferences |
| `PATCH` | `/webhook/user/profile` | `WF-03` | Update user display name |
| `PATCH` | `/webhook/user/preferences` | `WF-03` | Update user theme preference |
| `DELETE` | `/webhook/user/conversations` | `WF-03` | Clear all conversations for current user |
| `DELETE` | `/webhook/user/account` | `WF-03` | Permanently delete user account & all data |

*(Fallback Note: If deploying on an n8n setup where dynamic `:id` path params are disabled, endpoints `:id` may be passed as query parameters e.g. `GET /webhook/conversation?id=<uuid>` with identical request/response schemas.)*

### 14.2 Authentication Endpoints (Handled by Supabase Auth)
Frontend calls Supabase Auth directly via `@supabase/supabase-js` (over HTTPS):
- **Register:** `supabase.auth.signUp({ email, password, options: { data: { display_name } } })`
- **Login:** `supabase.auth.signInWithPassword({ email, password })`
- **Logout:** `supabase.auth.signOut()`
- **Session:** `supabase.auth.getSession()`

### 14.3 Chat Endpoints

#### `POST /webhook/chat` — Send Message (New or Existing Conversation)
**Request:**
```json
{
  "action": "send",
  "conversation_id": null,
  "content": "Explain PostgreSQL Row Level Security with a concise example."
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": "c7a9d4e2-1b3f-4c8a-9e2d-8f4a2b1c3d4e",
      "title": "Explain PostgreSQL Row Level Security with a concise...",
      "created_at": "2026-12-16T06:30:00.000Z",
      "updated_at": "2026-12-16T06:30:02.410Z"
    },
    "user_message": {
      "id": "a1111111-2222-3333-4444-555555555555",
      "role": "user",
      "content": "Explain PostgreSQL Row Level Security with a concise example.",
      "sequence_number": 1,
      "is_edited": false,
      "created_at": "2026-12-16T06:30:00.120Z"
    },
    "assistant_message": {
      "id": "b6666666-7777-8888-9999-000000000000",
      "role": "assistant",
      "content": "### PostgreSQL Row Level Security (RLS)\n\nRLS restricts which rows a user can read or modify...\n\n```sql\nALTER TABLE conversations ENABLE ROW LEVEL SECURITY;\n```",
      "sequence_number": 2,
      "model_used": "gemini-2.5-flash",
      "finish_reason": "STOP",
      "token_count": 148,
      "feedback": null,
      "created_at": "2026-12-16T06:30:02.410Z"
    }
  }
}
```

#### `POST /webhook/chat` — Edit User Message (`action: "edit"`)
```json
{
  "action": "edit",
  "conversation_id": "c7a9d4e2-1b3f-4c8a-9e2d-8f4a2b1c3d4e",
  "message_id": "a1111111-2222-3333-4444-555555555555",
  "content": "Explain PostgreSQL RLS specifically for multi-tenant SaaS apps."
}
```
*Response returns updated `user_message` (`is_edited: true`), `deactivated_after_seq: 1`, and the newly generated `assistant_message`.*

#### `POST /webhook/chat` — Regenerate AI Response (`action: "regenerate"`)
```json
{
  "action": "regenerate",
  "conversation_id": "c7a9d4e2-1b3f-4c8a-9e2d-8f4a2b1c3d4e",
  "message_id": "b6666666-7777-8888-9999-000000000000"
}
```

### 14.4 Conversation & Feedback Endpoints

#### `POST /webhook/conversations`
**Request:**
```json
{
  "title": "New Conversation"
}
```
**Response (`201 Created`):**
```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": "d8b2e1f4-3a5c-4d9b-8e1f-2a3b4c5d6e7f",
      "title": "New Conversation",
      "model_id": "gemini-2.5-flash",
      "created_at": "2026-12-16T06:28:00.000Z",
      "updated_at": "2026-12-16T06:28:00.000Z"
    }
  }
}
```

#### `GET /webhook/conversations?limit=30&offset=0`
**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "conversations": [
      {
        "id": "c7a9d4e2-1b3f-4c8a-9e2d-8f4a2b1c3d4e",
        "title": "Explain PostgreSQL Row Level Security with a concise...",
        "created_at": "2026-12-16T06:30:00.000Z",
        "updated_at": "2026-12-16T06:30:02.410Z"
      }
    ],
    "pagination": {
      "limit": 30,
      "offset": 0,
      "has_more": false
    }
  }
}
```

#### `GET /webhook/conversations/:id`
**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": "c7a9d4e2-1b3f-4c8a-9e2d-8f4a2b1c3d4e",
      "title": "Explain PostgreSQL Row Level Security with a concise...",
      "created_at": "2026-12-16T06:30:00.000Z",
      "updated_at": "2026-12-16T06:30:02.410Z"
    },
    "messages": [
      {
        "id": "a1111111-2222-3333-4444-555555555555",
        "role": "user",
        "content": "Explain PostgreSQL Row Level Security with a concise example.",
        "sequence_number": 1,
        "is_edited": false,
        "feedback": null,
        "created_at": "2026-12-16T06:30:00.120Z"
      },
      {
        "id": "b6666666-7777-8888-9999-000000000000",
        "role": "assistant",
        "content": "### PostgreSQL Row Level Security (RLS)...",
        "sequence_number": 2,
        "model_used": "gemini-2.5-flash",
        "feedback": 1,
        "created_at": "2026-12-16T06:30:02.410Z"
      }
    ]
  }
}
```

#### `PATCH /webhook/conversations/:id`
**Request:** `{ "title": "PostgreSQL Multi-Tenant RLS" }`  
**Response (`200 OK`):** `{ "success": true, "data": { "id": "...", "title": "PostgreSQL Multi-Tenant RLS", "updated_at": "..." } }`

#### `DELETE /webhook/conversations/:id`
**Response (`200 OK`):** `{ "success": true, "data": { "deleted_id": "c7a9d4e2-1b3f-4c8a-9e2d-8f4a2b1c3d4e" } }`

#### `POST /webhook/messages/:id/feedback`
**Request:** `{ "rating": 1 }` (`1` = thumbs up, `-1` = thumbs down, `0` = remove feedback)  
**Response (`200 OK`):** `{ "success": true, "data": { "message_id": "b666...", "rating": 1 } }`

### 14.5 Standardized Error Format
All `4xx` / `5xx` responses follow a uniform envelope:
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "The AI service is currently busy. Please wait a few seconds and try again.",
    "retryable": true,
    "request_id": "req_9f82a1c4"
  }
}
```

---

## 15. Database Schema

The database uses **Supabase PostgreSQL**. Authentication credentials (`email`, `encrypted_password`) are managed in Supabase's built-in `auth.users` table. Application tables reside in the `public` schema, referencing `auth.users(id)` with `ON DELETE CASCADE`.

### 15.1 Tables Definition

#### 1. `public.user_profiles`
Stores public-schema user profile attributes linked 1:1 to `auth.users`.
- `id`: `UUID` **PK**, **FK** -> `auth.users(id) ON DELETE CASCADE`
- `email`: `TEXT` `NOT NULL`
- `display_name`: `TEXT` `NOT NULL DEFAULT 'User'` (check length `1..60`)
- `avatar_url`: `TEXT` `NULL` (reserved for future avatar upload)
- `created_at`: `TIMESTAMPTZ` `NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ` `NOT NULL DEFAULT NOW()`

#### 2. `public.user_preferences`
Stores per-user UI and model preferences linked 1:1 to `auth.users`.
- `user_id`: `UUID` **PK**, **FK** -> `auth.users(id) ON DELETE CASCADE`
- `theme`: `TEXT` `NOT NULL DEFAULT 'system'` (`CHECK (theme IN ('light', 'dark', 'system'))`)
- `preferred_model`: `TEXT` `NOT NULL DEFAULT 'gemini-2.5-flash'`
- `created_at`: `TIMESTAMPTZ` `NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ` `NOT NULL DEFAULT NOW()`

#### 3. `public.conversations`
Stores chat thread metadata.
- `id`: `UUID` **PK** `DEFAULT gen_random_uuid()`
- `user_id`: `UUID` `NOT NULL`, **FK** -> `auth.users(id) ON DELETE CASCADE`
- `title`: `TEXT` `NOT NULL DEFAULT 'New Conversation'` (`CHECK (char_length(title) BETWEEN 1 AND 100)`)
- `model_id`: `TEXT` `NOT NULL DEFAULT 'gemini-2.5-flash'`
- `created_at`: `TIMESTAMPTZ` `NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ` `NOT NULL DEFAULT NOW()`

#### 4. `public.messages`
Stores individual ordered conversation turns. Soft-deactivation (`is_active = false`) supports non-destructive edit/regenerate auditing without sequence number collisions.
- `id`: `UUID` **PK** `DEFAULT gen_random_uuid()`
- `conversation_id`: `UUID` `NOT NULL`, **FK** -> `public.conversations(id) ON DELETE CASCADE`
- `user_id`: `UUID` `NOT NULL`, **FK** -> `auth.users(id) ON DELETE CASCADE` (denormalized for fast RLS without extra joins)
- `role`: `TEXT` `NOT NULL` (`CHECK (role IN ('user', 'assistant', 'system'))`)
- `content`: `TEXT` `NOT NULL`
- `sequence_number`: `INTEGER` `NOT NULL`
- `is_active`: `BOOLEAN` `NOT NULL DEFAULT TRUE`
- `is_edited`: `BOOLEAN` `NOT NULL DEFAULT FALSE`
- `edited_at`: `TIMESTAMPTZ` `NULL`
- `regenerated_from_id`: `UUID` `NULL`, **FK** -> `public.messages(id) ON DELETE SET NULL`
- `model_used`: `TEXT` `NULL`
- `token_count`: `INTEGER` `NULL`
- `created_at`: `TIMESTAMPTZ` `NOT NULL DEFAULT NOW()`

#### 5. `public.message_feedback`
Stores user ratings for AI assistant messages.
- `id`: `UUID` **PK** `DEFAULT gen_random_uuid()`
- `message_id`: `UUID` `NOT NULL`, **FK** -> `public.messages(id) ON DELETE CASCADE`
- `user_id`: `UUID` `NOT NULL`, **FK** -> `auth.users(id) ON DELETE CASCADE`
- `rating`: `SMALLINT` `NOT NULL` (`CHECK (rating IN (-1, 1))`)
- `created_at`: `TIMESTAMPTZ` `NOT NULL DEFAULT NOW()`
- `updated_at`: `TIMESTAMPTZ` `NOT NULL DEFAULT NOW()`
- **Unique Constraint:** `UNIQUE (message_id, user_id)`

### 15.2 Indexing & RLS Strategy
- **Indexes:**
  - `idx_conversations_user_updated` ON `conversations(user_id, updated_at DESC)` — fast sidebar loading.
  - `idx_messages_conv_active_seq` ON `messages(conversation_id, sequence_number ASC) WHERE is_active = TRUE` — fast context & thread retrieval.
  - `idx_messages_user_id` ON `messages(user_id)` — fast RLS evaluation.
  - `idx_feedback_message_id` ON `message_feedback(message_id)`.
- **Row Level Security (RLS):**
  - Enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`) on all 5 `public` tables.
  - Policy pattern for `conversations`, `messages`, `message_feedback`, `user_preferences`: `USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`.
  - Policy pattern for `user_profiles`: `USING (auth.uid() = id) WITH CHECK (auth.uid() = id)`.

---

## 16. Entity Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS {
        uuid id PK
        text email
        timestamptz created_at
    }
    USER_PROFILES {
        uuid id PK,FK
        text email
        text display_name
        text avatar_url
        timestamptz created_at
        timestamptz updated_at
    }
    USER_PREFERENCES {
        uuid user_id PK,FK
        text theme
        text preferred_model
        timestamptz created_at
        timestamptz updated_at
    }
    CONVERSATIONS {
        uuid id PK
        uuid user_id FK
        text title
        text model_id
        timestamptz created_at
        timestamptz updated_at
    }
    MESSAGES {
        uuid id PK
        uuid conversation_id FK
        uuid user_id FK
        text role
        text content
        int sequence_number
        boolean is_active
        boolean is_edited
        timestamptz edited_at
        uuid regenerated_from_id FK
        text model_used
        int token_count
        timestamptz created_at
    }
    MESSAGE_FEEDBACK {
        uuid id PK
        uuid message_id FK
        uuid user_id FK
        smallint rating
        timestamptz created_at
        timestamptz updated_at
    }

    AUTH_USERS ||--|| USER_PROFILES : "has profile"
    AUTH_USERS ||--|| USER_PREFERENCES : "has preferences"
    AUTH_USERS ||--o{ CONVERSATIONS : "owns"
    CONVERSATIONS ||--o{ MESSAGES : "contains"
    AUTH_USERS ||--o{ MESSAGES : "authors/owns"
    MESSAGES ||--o| MESSAGES : "regenerated_from"
    MESSAGES ||--o{ MESSAGE_FEEDBACK : "receives"
    AUTH_USERS ||--o{ MESSAGE_FEEDBACK : "submits"
```

---

## 17. Security Architecture

1. **Zero Secret Exposure in Frontend:**
   - `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` MUST NEVER appear in HTML/JS files, environment variables bundled to the browser, or `localStorage`/`sessionStorage`.
   - All n8n credentials are stored in n8n's encrypted credential store (`N8N_ENCRYPTION_KEY`).
   - Gemini API key is passed via HTTP header (`x-goog-api-key`) rather than URL query parameter (`?key=`) to prevent leakage in proxy/server access logs.
2. **Authentication & Authorization:**
   - Every n8n webhook requires a valid Supabase JWT in `Authorization: Bearer <token>`.
   - n8n validates the token via Supabase `GET /auth/v1/user` and derives `user_id` exclusively from the verified token—never from request bodies.
   - n8n forwards the user's JWT when querying Supabase PostgREST so PostgreSQL RLS enforces tenant isolation at the database engine level.
3. **XSS Prevention & Safe Markdown Rendering:**
   - Raw user messages are rendered safely via `element.textContent` (never `innerHTML`).
   - AI Markdown is parsed with `marked` (with raw HTML disabled or strictly filtered) and immediately passed through `DOMPurify.sanitize(html, { ALLOWED_TAGS: [...], ALLOWED_ATTR: [...] })` before DOM insertion.
   - External links are rewritten by a DOMPurify hook to enforce `target="_blank" rel="noopener noreferrer"` and disallow `javascript:` or `data:` URI schemes.
   - Content Security Policy (CSP) meta/HTTP header restricts script sources (`script-src 'self' https://cdn.jsdelivr.net`), disallows inline scripts, and enforces SRI (`integrity="sha384-..."`) on all CDN scripts.
4. **Input Validation & Payload Bounds:**
   - Frontend and n8n both enforce: message length `1..8,000` chars, title length `1..100` chars, UUID format validation via regex, and JSON schema checks.
5. **Webhook Protection, CORS & Rate Limiting:**
   - CORS configured strictly to the production frontend origin (never `*` in production).
   - HTTPS/TLS enforced end-to-end across static hosting, n8n reverse proxy, Supabase, and Gemini API.
   - Rate limiting enforced at the reverse proxy / Cloudflare / n8n gateway (e.g., max `20 requests/minute` per IP/user on `/webhook/chat`) to protect Gemini quota and prevent abuse.
6. **Storage Hygiene:**
   - `localStorage` stores ONLY non-sensitive UI preferences (`aether_theme`, `sidebar_collapsed`) and Supabase Auth session tokens managed by `@supabase/supabase-js` (protected via strict CSP + DOMPurify XSS defense).

---

## 18. Performance Requirements

| Metric / Area | Target & Strategy |
| :--- | :--- |
| **Chat Response Latency** | n8n orchestration overhead < 350ms; end-to-end Gemini Flash response < 2.5s–4.5s (p50) depending on output length. |
| **Loading States** | Immediate optimistic rendering of user message + animated typing indicator (< 50ms UI feedback); skeleton loaders while fetching conversation history. |
| **Timeouts & Retries** | Frontend `fetch()` `AbortController` timeout: `55s` for `/webhook/chat`, `15s` for CRUD endpoints. n8n Gemini HTTP node timeout: `45s` with 1 automatic exponential-backoff retry (`1.5s`) only on transient `429`/`503` errors. |
| **Pagination** | Sidebar loads `30` conversations per page with a "Load more" trigger; long conversations fetch the most recent `50` messages with "Load older messages" upward pagination. |
| **Context Window & Token Limits** | Default `gemini-2.5-flash` context window (1M tokens supported by API, **MVP capped at 12,000 input tokens / last 20 active messages** and `maxOutputTokens: 4096`) to keep latency low and costs predictable. Older messages remain viewable in DB/UI but are pruned from the Gemini `contents[]` sliding window in n8n. |
| **Graceful Degradation** | If Supabase DB write fails after Gemini responds (rare), n8n logs the failure and returns a `500` with retry guidance; if Gemini is down, user's unsent/failed prompt stays recoverable in UI via "Retry". |

---

## 19. Error Handling Strategy

| Error Scenario | HTTP Status | Internal Code | User-Facing Message | Recovery Action |
| :--- | :--- | :--- | :--- | :--- |
| Empty or >8,000 char message | `400` | `INVALID_INPUT` | "Message must be between 1 and 8,000 characters." | Focus composer; preserve text |
| Expired/Missing JWT | `401` | `UNAUTHORIZED` | "Your session has expired. Please log in again." | Attempt silent refresh; else redirect to Login |
| Access unowned/missing chat | `404` | `NOT_FOUND` | "This conversation could not be found." | Refresh sidebar; return to Welcome Screen |
| Gemini Rate Limit (`429`) | `429` | `RATE_LIMITED` | "AI service is temporarily busy. Please wait a moment and retry." | Show inline Retry button |
| Gemini Safety Block | `200` / `422` | `CONTENT_BLOCKED` | "The AI could not generate a response for this prompt due to safety guidelines." | Allow user to edit prompt |
| Gemini Timeout (>45s) | `504` | `AI_TIMEOUT` | "The AI took too long to respond. Please try again." | Show inline Retry button |
| Database / n8n Internal Error | `500` | `INTERNAL_ERROR` | "Something went wrong while saving your request. Please retry." | Log sanitized error in `WF-04`; show Retry |
| Offline / Network Error | `0` (Client) | `NETWORK_ERROR` | "Unable to reach the server. Check your internet connection." | Show offline toast + Retry |

---

## 20. Testing Strategy

### 20.1 Test Pyramid & Scope
1. **Frontend Unit & DOM Tests (manual checklist + lightweight JS test runner / browser assertions):**
   - Input validation, Enter vs. Shift+Enter behavior, auto-resize bounds, local theme switching, Markdown-to-sanitized-HTML output (verifying `<script>alert(1)</script>` and `<img onerror=...>` are stripped by `DOMPurify`).
2. **n8n Workflow & API Contract Tests (Postman / Bruno / `curl` suite):**
   - Test every webhook with valid JWT, expired JWT (`401`), malformed UUID (`400`), cross-user conversation ID (`404`), and simulated Gemini `429`/`504` responses.
3. **End-to-End (E2E) Integration Scenarios:**
   - **Auth:** Register new account -> verify `user_profiles` & `user_preferences` auto-created -> logout -> login -> verify session persistence on refresh.
   - **Chat & Context:** Send message on Welcome Screen -> verify auto-created conversation & title -> ask follow-up referencing Turn 1 -> verify Gemini answers with Turn 1 context.
   - **Conversation Management:** Create 3 chats -> switch rapidly -> verify correct messages render without bleed-over -> rename chat -> delete chat -> confirm persistence after hard reload.
   - **Message Interaction:** Copy AI response -> Copy individual code block -> Edit Turn 1 user message -> verify Turn 2+ deactivated and new AI response generated -> Regenerate latest AI response -> Click Thumbs Up/Down and verify state persists on reload.
   - **Settings & Account Deletion:** Toggle Dark mode -> reload -> verify dark mode -> Clear all history -> verify empty sidebar -> Delete account -> verify login fails afterward and DB rows are cascaded.
   - **Responsive & Accessibility:** Verify `375px` (mobile), `768px` (tablet), and `1440px` (desktop) viewports; complete full chat flow using keyboard only (`Tab`, `Enter`, `Shift+Enter`, `Escape`).

---

## 21. Deployment Strategy

### 21.1 Recommended Low-Cost / Free-Tier Stack

| Layer | Recommended Hosting | Free-Tier Limits & Constraints | Upgrade Path |
| :--- | :--- | :--- | :--- |
| **Frontend** | **Netlify**, **Vercel**, or **GitHub Pages** | Free SSL, global CDN, ~100 GB bandwidth/mo (sufficient for thousands of users). | Pro plans (~$19–$20/mo) for team controls |
| **Backend (n8n)** | **Self-Hosted Docker on VPS** (Hetzner/Oracle Cloud Free Tier/Render/Railway) OR **n8n Cloud** | n8n Cloud Starter (~€20/mo, 2.5k executions, 14-day trial); Render free web services sleep after 15m inactivity (bad for webhook latency). **Best low-cost:** ~$4–$6/mo always-on VPS with Docker + Caddy/Nginx HTTPS. | Scale VPS RAM/workers or n8n Queue Mode |
| **Database & Auth** | **Supabase Free Tier** | 50,000 MAUs, 500 MB DB, 5 GB egress. **Constraint:** Pauses after 7 days of zero DB activity. | Supabase Pro ($25/mo) removes auto-pause |
| **AI Model** | **Google Gemini API** (`gemini-2.5-flash`) | Google AI Studio Free Tier has strict RPM/RPD limits (e.g., ~10–15 RPM) and data logging policies; Pay-as-you-go billing recommended for production privacy & higher quotas. | Pay-as-you-go per 1M tokens (very low cost for Flash) |

### 21.2 Environment Configuration Checklist
- **Frontend (`config.js`):** `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `N8N_WEBHOOK_BASE_URL` (public non-secret values only).
- **n8n Credentials & Env Vars:** `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `N8N_ENCRYPTION_KEY`, `CORS_ALLOWED_ORIGINS`.

---

## 22. MVP Development Phases

1. **Phase 1 — Foundation & Database (Days 1–2):**
   - Provision Supabase project, execute SQL schema, indexes, triggers, and RLS policies; configure Supabase Auth settings.
2. **Phase 2 — n8n Backend Workflows (Days 3–5):**
   - Set up n8n instance + credentials; build and test `WF-04` (Error Handler), `WF-03` (User Management), `WF-02` (Conversation Management & Feedback), and `WF-01` (Chat Processing + Gemini integration).
3. **Phase 3 — Frontend Core Shell & Auth (Days 6–8):**
   - Build HTML5/Bootstrap 5 responsive layout, design tokens (Light/Dark), Auth views, `supabase-js` session management, and `api.js` Fetch wrapper.
4. **Phase 4 — Chat Experience & Message Interactions (Days 9–12):**
   - Implement Welcome Screen, auto-resizing composer, Markdown + DOMPurify + highlight.js + code copy, conversation CRUD, message Edit/Regenerate, Feedback, and Settings modal.
5. **Phase 5 — QA, Security Audit & Deployment (Days 13–14):**
   - Execute full E2E test suite, XSS/RLS penetration checks, Lighthouse accessibility/performance audit, and deploy frontend + n8n + Supabase production config.

---

## 23. Acceptance Criteria

| Feature Area | Verifiable Acceptance Criteria |
| :--- | :--- |
| **Authentication** | Unauthenticated users are blocked from the chat workspace. Registering creates `auth.users`, `user_profiles`, and `user_preferences`. Logging out clears session tokens and prevents subsequent webhook calls (`401`). |
| **Chat & Gemini Context** | Submitting a prompt returns a formatted Gemini response in `< 10s` under normal network conditions. Asking a follow-up pronoun question ("Explain point 2 further") accurately references the prior turn. |
| **Conversation Lifecycle** | First message auto-creates a conversation with a `<= 60`-char title. Switching, renaming, and deleting persist across browser reloads. Deleted chats return `404` on direct fetch. |
| **Markdown & Code Copy** | Headings, lists, tables, inline code, and fenced code blocks render cleanly. Clicking "Copy code" copies exact raw code without UI button text. Malicious `<script>` or `onerror` payloads are stripped cleanly. |
| **Edit & Regenerate** | Editing Turn 1 updates its text (`is_edited: true`), removes/deactivates Turn 2+ from UI, and generates a fresh AI reply. Regenerating replaces the latest AI reply cleanly. |
| **Feedback & Settings** | Thumbs-up/down toggles persist across reload. Light/Dark theme persists across reload without white flash. "Clear History" empties all chats; "Delete Account" permanently revokes login and removes all user rows. |
| **Security** | Zero instances of `GEMINI_API_KEY` or `SERVICE_ROLE_KEY` in frontend bundle or browser network requests. User A attempting to read/patch/delete User B's `conversation_id` receives `404`/`403`. |

---

## 24. Risks and Mitigation

| Risk | Severity | Likelihood | Mitigation |
| :--- | :--- | :--- | :--- |
| **Gemini Free-Tier Rate Limits (`429`)** | High | High | Use `gemini-2.5-flash` (highest RPM), enforce frontend debounce + n8n per-user rate limit, add single retry with backoff, and configure Pay-as-you-go billing for production. |
| **n8n Cold Starts / Sleep on Free Hosts** | Medium | High | Avoid sleeping free PaaS tiers (like Render Free) for n8n; host on an always-on ~$5/mo VPS or n8n Cloud. |
| **Supabase Free-Tier 7-Day Pause** | Medium | Medium | Document operational schedule (keep-alive health ping or upgrade to Supabase Pro for production SLA). |
| **XSS via AI-Generated HTML/Markdown** | Critical | Medium | Strictly sanitize all `marked` HTML output through `DOMPurify` + enforce CSP headers + SRI hashes. |
| **Token Window Overflow on Long Chats** | Medium | Medium | Implement sliding window in `WF-01` (last 20 active messages / 12,000-token char-estimate cap) before calling Gemini. |
| **CORS Preflight Failures with n8n** | Medium | High | Explicitly configure `Access-Control-Allow-Origin`, `Allow-Headers: Authorization, Content-Type`, and `OPTIONS` handling at n8n/reverse-proxy layer. |

---

## 25. Future Roadmap

The MVP architecture is intentionally decoupled so post-MVP features can be layered cleanly without rewriting core foundations:

1. **v1.1 — Streaming & UX Polish:** Replace synchronous webhook response with an SSE/chunked proxy or Supabase Realtime broadcast channel so Gemini tokens stream live into the UI; add AI-summarized conversation titles.
2. **v1.2 — Export & Sharing:** Add `GET /webhook/conversations/:id/export` (Markdown/JSON/PDF) and a `shared_conversations` table (`share_token` UUID) for public read-only links.
3. **v1.3 — Multimodal & Voice:** Add Supabase Storage bucket for image/PDF uploads passed as `inlineData` / File API parts to Gemini; integrate Web Speech API for voice-to-text input.
4. **v1.4 — Multi-Model & Custom Assistants:** Populate a `models` config table in Supabase and add a `system_prompt` column on `conversations` + a `custom_assistants` table; route n8n HTTP nodes dynamically by `model_provider`.
5. **v2.0 — RAG & Agentic Tool Calling:** Enable `pgvector` inside the existing Supabase PostgreSQL instance for document embeddings, add n8n sub-workflows for web search grounding and Gemini `functionDeclarations` (tool calling).
