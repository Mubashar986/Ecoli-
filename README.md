# Ecoli-

Interactive STEM & AI learning web application built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **KaTeX**, **LibSQL/SQLite**, **Framer Motion**, **Mermaid**, and **Google `three-live`** sandboxed 3D & AR/VR scenes.

## Features
- **Interactive Equation Feed (`/feed` & `/equations`):** 80+ STEM & AI equations across Physics, Maths, Chemistry, Biology, Astronomy, and AI & ML with live interactive simulations.
- **Voyage Courses (`/voyage`):** Guided drag-to-learn worlds and interactive lessons with XP & streak tracking.
- **Ecoli Socratic Tutor (`/tutor` & floating Ask Ecoli drawer):** Server-side agentic harness with progressive craft skills (`skills/3d-world-craft`, `skills/2d-sim-craft`, `skills/diagram-craft`), multimodal image upload, voice input/read-aloud, and live on-the-fly 2D/3D artifacts.
- **Interactive 3D · AR · VR Studio (`/studio`):** Custom `f(x)` plotter with derivatives & integrals, Physics/AI engines, and a Google `three-live` 3D Lab with 60fps animation, Explode, X-Ray, Cross-Section Slicer, AI Director Tour, Broken-World Fix-It challenges, Live AI 3D Mutation + Undo/Redo, A/B Split-Compare, SQLite 3D Vault, and AR/VR handoff.
- **Living Sky (`/sky`), Daily Challenge (`/challenge`), & Profile (`/you`):** FSRS spaced-repetition reviews, date-seeded daily challenges, and SQLite-backed Email/Password + Google OAuth authentication.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` with your OpenAI-compatible LLM gateway (and optional Google OAuth credentials):
   ```env
   COMPATIBLE_BASE_URL=https://your-gateway/v1
   COMPATIBLE_API_KEY=your_api_key
   # Optional for Google Sign-In:
   # GOOGLE_CLIENT_ID=...
   # GOOGLE_CLIENT_SECRET=...
   ```
3. Build and start:
   ```bash
   npm run build
   npm run start
   ```
