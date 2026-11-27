# Socius

**Your AI listens. Your people should too.**

Socius is a social game, guided by Milo the golden retriever, for young adults who moved cities and now tell an AI chatbot about their day instead of a friend. It turns that moment into a bridge back to real people. Milo matches you with someone who's been there, both say yes, and you get the first line. Quests, clans and levels make reaching out a habit; rewards only count when a human replies.

## Run it

It's a static site, so no build step is needed.

- **GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / `(root)`. Your site goes live at `https://<username>.github.io/socius/`.
- **Locally:** run `python3 -m http.server` in this folder, then open `http://localhost:8000`. Opening `index.html` directly also works in most browsers, but some block local fonts, so a server is safer.

## Project structure

```
socius/
├── index.html          # Page shell and markup
├── css/
│   └── styles.css      # All styles (design tokens, layout, components, responsive rules)
├── js/
│   └── app.js          # App logic: router, landing page, onboarding, play, chats, clans, coach, learn
├── api/
│   └── milo.js         # Vercel function: Milo's message ideas (key stays on the server)
├── evals/              # node evals/run-evals.js
├── assets/
│   ├── fonts/          # Fredoka (wordmark), Nunito (interface), Lora (reading text)
│   ├── milo/           # Milo mascot poses
│   ├── avatars/        # 16 illustrated profile pictures
│   ├── milo-hero.webp  # Animated Milo for the landing page
│   └── milo-hero-poster.jpg
└── docs/
    └── Socius_two-pager.pdf
```

## What's inside

| Area | What it does |
|---|---|
| Landing page | Story, how it works, the six levels, FAQs, stories, short videos |
| Onboarding | Interests, invite old friends on WhatsApp, join a local clan, daily energy, safety contact |
| Home | Milo's welcome, old friends who've been there, annual clan meetup |
| Play | Six levels from *Say hello* to *Host* on one path, real-life quests |
| Chats | Every conversation in one place, Milo as a message helper (not a chat), quest chats |
| Clans | Choose or create a local clan, events and RSVPs |
| Progress | Private weekly mood report, wins and areas to grow |
| Coach | Optional paid coaching, or free through a partnered college or company |
| Learn | Short videos, books recommended by Milo, quick reads |

## How the game works

- **XP:** your experience. Small quests give a little; meetups give the most.
- **Gems:** earned only when a real person replies or you meet up. They save your streak (10, then 20, 40, 80… gems).
- **Energy:** the minutes a day you choose to give your people.
- Nobody is ever rated, and both people say yes before anyone messages.

## Milo, the message helper

Milo is **not a chatbot**. There is no chat to vent into. You tap what's going on (a rough day at work, a quiet weekend, missing home, good news…), Milo suggests a friend who has been through the same thing (you can pick someone else), and you can add one optional line. Milo returns **3 ways to start a message and 2 questions to ask**. "Use this" puts a line into your chat with that friend so you can edit it into your own words. Milo never sends anything.

Why: a chatbot that listens gives quick relief but takes time away from people (a balancing loop that feeds a reinforcing one). Milo works at the moment you would open a chatbot and hands it to a person instead.

| Ideas come from | When | Key stored where |
|---|---|---|
| Socius server (OpenAI `gpt-4o-mini`) | Deployed on Vercel with `OPENAI_API_KEY` set | Vercel environment variables only |
| Your own OpenAI key | A visitor adds one in Milo's **AI settings** | That visitor's browser only |
| Claude | When the page runs inside claude.ai | Not needed |
| Built-in ideas | No AI connected, or the AI answers in the wrong shape | Not needed |

**Safety:** the optional line is checked for crisis words before any AI call. If it sounds unsafe, Milo skips the ideas and shows Tele-MANAS **14416** (free, 24/7 in India), **112**, and a one-tap message to the user's safety contact.

### Set up on Vercel

1. Vercel → your project → **Settings → Environment Variables** → add `OPENAI_API_KEY`. Optional: `OPENAI_MODEL` (defaults to `gpt-4o-mini`).
2. Redeploy. `GET /api/milo?test=1` should return `{"configured": true, "openai": "working"}`.

Never commit a real key. `.env` files are git-ignored; see `.env.example`. (Supabase is no longer used: there is no chat history to store.)

## Evals

`node evals/run-evals.js` runs 22 checks: 18 on Milo's built-in helper engine (each with 8 random seeds) and 4 on the server function with OpenAI mocked out. They cover crisis lines (plain, indirect, hidden, after an injection), no false alarms, "never acts like a chatbot", the right friend for the moment, using your detail, no broken sentences, no forceful or therapy wording, and rejecting a chatty AI answer. `evals/build-engine.js` copies the engine out of `js/app.js` first, so the evals always test the shipped code.

## Tech

Plain HTML, CSS and JavaScript with no framework and no build step, plus one Vercel serverless function in `api/` that keeps the OpenAI key on the server. Progress is saved in the browser's `localStorage`.

## Note

Prototype set in 2026. Milo is a message helper, not a chatbot and not an agent that watches your phone: he only sees the moment, friend and optional line you give him. People, clans, stories, partners and numbers are illustrative. `docs/Socius_two-pager.pdf` is the earlier write-up for a 2040 design challenge.
