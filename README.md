# NEURALIS AI — Neural Intelligence Core

A futuristic, responsive AI control-room interface with a procedural Three.js neural visualization.

## Features
- Procedural 3D neural-core visualization (no static brain image)
- Interactive orbit / pointer drag and automatic rotation
- Glowing particle nodes, connection paths, and animated signal points
- Live system clock, uptime, activity bars, and responsive dashboard
- Command input with staged visual processing sequence
- Quick prompts and optional browser speech recognition
- Mobile-friendly layout

## Run locally
This project uses browser ES modules and an import map. Open it through a local static server (not directly as a file URL), for example:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Important: demo mode
The current command response is a **front-end demonstration**, not a connected AI model. The thinking sequence is a visual simulation. To enable real answers, add a server-side API endpoint and call it from `app.js`. Keep provider API keys on the server; never commit secrets or put private keys in browser JavaScript.

## Suggested next milestones
1. Add a server-side AI endpoint (provider of choice).
2. Stream model responses into the Intelligence Output panel.
3. Add conversation history and session persistence.
4. Add optional voice output and configurable system settings.
5. Tune the neural visualization for performance on mobile devices.

## Stack
- HTML / CSS / JavaScript
- Three.js (loaded from jsDelivr CDN)
- Web Speech API (optional, browser-dependent)

