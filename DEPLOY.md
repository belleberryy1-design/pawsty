# Pawsty — Deploy Guide

## What's in this project

```
pawsty/
├── server.js          ← Backend (Express server)
├── package.json       ← Node dependencies
├── .env.example       ← API key template
├── .gitignore
└── public/
    └── index.html     ← Your dashboard frontend
```

---

## Step 1 — Get your API keys

### Anthropic (for AI Captions)
1. Go to https://console.anthropic.com
2. Sign in or create a free account
3. Click "API Keys" → "Create Key"
4. Copy the key (starts with `sk-ant-...`)

### OpenAI (for AI Image Generation)
1. Go to https://platform.openai.com/api-keys
2. Sign in or create a free account
3. Click "Create new secret key"
4. Copy the key (starts with `sk-...`)
5. Note: DALL·E 3 costs ~$0.04 per image generated

---

## Step 2 — Push to GitHub

1. Go to https://github.com and create a free account
2. Click "New repository" → name it `pawsty` → click "Create repository"
3. Download and install Git from https://git-scm.com if you don't have it
4. Open a terminal/command prompt in your `pawsty` folder and run:

```bash
git init
git add .
git commit -m "Initial Pawsty project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/pawsty.git
git push -u origin main
```

---

## Step 3 — Deploy to Render (free)

1. Go to https://render.com and sign up with your GitHub account
2. Click **"New"** → **"Web Service"**
3. Connect your GitHub account and select the `pawsty` repository
4. Fill in the settings:
   - **Name:** pawsty
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Scroll down to **"Environment Variables"** and add:
   - `ANTHROPIC_API_KEY` → paste your Anthropic key
   - `OPENAI_API_KEY` → paste your OpenAI key
6. Click **"Create Web Service"**
7. Wait ~2 minutes — Render gives you a live URL like `pawsty.onrender.com` 🎉

---

## Step 4 — Test it

- Open your Render URL
- Go to **AI Captions** → type a topic → click Generate
- Go to **AI Images** → describe an image → click Generate

---

## Running locally (optional)

```bash
# In the pawsty folder:
cp .env.example .env
# Edit .env and add your API keys

npm install
npm run dev
# Open http://localhost:3000
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| "Failed to generate captions" | Check your ANTHROPIC_API_KEY in Render environment variables |
| "Failed to generate image" | Check your OPENAI_API_KEY and make sure you have credits |
| Site not loading | Check Render logs — click your service → "Logs" tab |
| Changes not showing | Push to GitHub again, Render auto-redeploys |
