# Clarivo — Clarity Before Creation.

An immersive, interactive landing-page prototype for Clarivo, an AI-powered conversational requirement discovery platform.

## What is included

- A cinematic Three.js signpost installation inspired by the supplied visual reference.
- Nine individually interactive Clarivo module boards.
- Hover-to-zoom with forward depth movement, neon edge glow and pointer feedback.
- Click-to-open module detail panels.
- A pinned, scroll-driven camera journey through the signpost scene.
- Responsive layout and reduced-motion handling.
- Supporting product-principle sections below the 3D experience.

## Run locally

Requirements: Node.js 18+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

## Stack

- React + Vite
- Three.js for the 3D scene
- GSAP + ScrollTrigger for scroll-synchronised camera movement
- CSS for responsive layout and detail panels

## Interactions

- Hover a signboard to bring it forward, enlarge it and illuminate its edge.
- Click a signboard to open its module description.
- Scroll through the pinned scene to move the camera around the installation.
- Use the module list below the scene to open module descriptions without the 3D interaction.

## Current scope

This commit implements the Clarivo landing-page experience and interactive module showcase. The AI discovery workflow, Gemini API, FastAPI backend, persistent project storage and PDF generation are not connected in this frontend prototype yet; they can be integrated as the application backend is developed.

## Brand

Clarivo — Never Assume. Always Clarify and Verify.
Built by Pixel Pair for BuildWithBold.
