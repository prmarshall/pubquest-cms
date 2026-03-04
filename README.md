# PubQuest CMS

Content management frontend for **PubQuest** — a pub crawl / scavenger hunt game. Used to manage quests, objectives, NPCs, and other game content.

Built with Next.js 14, TypeScript, and Tailwind CSS. Runs on port **3002**.

## Prerequisites

- Node.js 18+
- [pubquest-api](../pubquest-api) running locally on port **3000**

## Setup

```bash
npm install
npm run dev
```

## Configuration

The API URL defaults to `http://localhost:3000` and can be overridden in `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Docs

- [Setup Guide](docs/SETUP_GUIDE.md)
- [Roadmap](docs/ROADMAP.md)
