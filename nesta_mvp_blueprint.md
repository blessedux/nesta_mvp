# Nesta MVP Technical Blueprint

This document describes the proposed **stack** and **implementation plan** for building the Nesta MVP — a dual-agent conversational AI tool with immersive real-time visualization.

---

## 1. Vision

Nesta provides two main experiences:
- **Dune Canvas**: An infinite, living canvas with GSAP-animated gradient background and real-time sketch-like nodes representing concepts.
- **Graphs View**: A concrete, organized diagram of nodes and edges with semantic distances and branching logic.

Two agents power the system:
- **Agent A (Inquisitor)**: Extracts concepts, builds semantic tree, provides summaries and references.
- **Agent B (Visualizer)**: Suggests visualization hints (weights, clarity states) for nodes and edges.

---

## 2. Tech Stack

### Frontend
- **Next.js 14 (App Router)** with **TypeScript**.
- **Tailwind CSS** for styling with a unified design system.
- **GSAP** for immersive canvas animations and micro-interactions.
- **D3-force** on `<canvas>` for scalable graph rendering.
- **Zustand** for global state management.
- **Zod** for runtime schema validation.

### Backend / AI Layer
- **Vercel AI SDK** (`ai`, `@vercel/ai`) for streaming conversations and JSON deltas.
- **OpenAI GPT (gpt-4o-mini)** initially, swappable for other providers.
- **Edge Runtime** for fast streaming endpoints (`app/api/chat`, `app/api/expand`).

### Speech I/O
- **STT:** Browser Web Speech API for MVP (later upgrade to Deepgram).
- **TTS:** Browser `speechSynthesis` (later upgrade to ElevenLabs).

---

## 3. Master Prompt

The system prompt enforces:
- Concept extraction into nodes (id, label, summary, depth, related terms, reference links).
- Visualization hints (nodeWeight, linkStrength, clusterTag, state).
- JSON-only structured responses, streamed as deltas.

This ensures reliable real-time updates and strict separation of logic vs visuals.

---

## 4. Core Features

1. **Dual Views**:
   - *Dune Canvas*: Infinite animated background, ghost → solid node transitions, pan/zoom interactions.
   - *Graphs*: Force-directed diagram with nodes, edges, and popovers for related terms and links.

2. **Nodes**:
   - Tentative ideas appear as **ghost nodes** (blurred, low opacity).
   - Confirmed ideas become **solid nodes** (sharp, brighter).
   - Reinforced ideas increase in size and link thickness.

3. **Node Interaction**:
   - **Click**: Reveal related terms (depth up to 3).
   - **Click Related Term**: Expand children under that node.
   - **Long-Press**: Promote node to new root (depth resets).
   - **Link Buttons**: Open reference URLs in new tabs.

4. **Infinite Canvas**:
   - Sand-like moving gradient background (GSAP-driven).
   - Drag-to-pan, wheel-to-zoom with smooth inertia.

---

## 5. Project Structure

```
/app
  /api
    /chat/route.ts           // main conversation endpoint
    /expand/route.ts         // expand related terms for a node
  /dune/page.tsx             // Dune Canvas view
  /graphs/page.tsx           // Graphs view
  /page.tsx                  // entry with view toggle
/components
  CanvasDune.tsx             // GSAP sand canvas renderer
  GraphCanvas.tsx            // D3-force graph renderer
  NodeCard.tsx               // node popover with links + related terms
/lib
  types.ts                   // Node/Edge interfaces
  store.ts                   // Zustand state store
  schema.ts                  // Zod validators
  ai.ts                      // Vercel AI SDK config
```

---

## 6. Deployment

- Hosted on **Vercel** with default Next.js build pipeline.
- **Edge runtime** endpoints ensure streaming JSON is performant.
- No authentication in MVP (straight into canvas).
- Later: add user accounts, persistence, and custom agent settings.

---

## 7. Roadmap

1. **MVP**:
   - Text input → concept extraction → real-time nodes.
   - Dual views (Dune & Graphs) with toggle.
   - Node popover with related terms + links.
   - STT + TTS for voice interface (basic).

2. **Next Iterations**:
   - Persistence of maps.
   - User authentication & cloud storage.
   - Enhanced TTS/STT with 3rd-party APIs.
   - Theming & collectible “art” export.
   - Collaboration (multi-user canvas).

---

## 8. Design Philosophy

- **Unified Aesthetic**: One design system across both views.
- **Collectible Maps**: Each conversation doubles as a piece of living art.
- **Human-Like Growth**: Visuals evolve in clarity as ideas sharpen.
- **Infinite Canvas**: Scroll, pan, zoom — never limited by screen space.

---

Nesta is not just a conversation tool.  
It’s a **semantic atlas of your thoughts**, rendered as **living art** in real-time.
