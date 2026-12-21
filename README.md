# PTCB AI Tutor

A free, private PTCB / PTCE study app for iPhone. It's a Progressive Web App you install from Safari ("Add to Home Screen").

- 8 lessons (2026 PTCE outline) that can be read aloud
- 170 practice questions in the 4 PTCE domains, plus a pharmacy calculations set
- 90-question timed mock exam, weighted like the real PTCE
- 232 drug flashcards (top 200+), drug quiz and searchable list
- Progress dashboard, missed-question review, backup and restore
- Talking AI teacher using **free** engines only:
  - **Ollama** on your own computer, reached privately through **Tailscale**
  - or a small model running **inside Safari** on the iPhone (WebLLM, experimental)
- Free voice: iPhone built-in text-to-speech; Safari speech recognition or the keyboard microphone

## Cost: $0

No paid APIs, no API keys, no database service, no subscriptions. Hosting is GitHub Pages (free).

## Privacy

- All progress, flashcards, exam results and AI conversations are stored **only on your iPhone** (browser storage). Nothing is uploaded.
- AI conversations go directly from your iPhone to **your own computer** over Tailscale's encrypted private network, or stay on the iPhone (WebLLM).
- An optional PIN lock protects the app on your phone.
- On a free GitHub account, GitHub Pages requires a public repository, so this code and the question bank are publicly readable. They contain no personal data.

## Hosting on GitHub Pages

1. Repository → **Settings → Pages**
2. Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)** → Save
3. After a minute the app is at `https://<username>.github.io/ptcb-ai-tutor/`

## Free AI teacher on your Windows computer (Ollama + Tailscale)

1. Install **Ollama** (ollama.com) and run in PowerShell: `ollama pull llama3.2:3b`
2. Ollama settings: turn on **Expose Ollama to the network** (or set the environment variable `OLLAMA_HOST=0.0.0.0`).
3. Set the environment variable `OLLAMA_ORIGINS=https://<username>.github.io`, then restart Ollama.
4. Install **Tailscale** (free Personal plan) on the computer **and** the iPhone, and sign in to the same account on both.
5. In the Tailscale admin console → **DNS**: enable **MagicDNS** and **HTTPS Certificates**.
6. On the computer, in PowerShell: `tailscale serve --bg 11434`
7. Copy the `https://<computer>.<tailnet>.ts.net` address it prints. In the app → **Settings → AI teacher**, paste it, model `llama3.2:3b`, tap **Save and test**.

The computer must be on and awake, and Tailscale connected on the iPhone, for AI chat. Everything else works offline.
