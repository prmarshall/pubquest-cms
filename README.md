# PubQuest CMS

Content Management System for PubQuest - manage quests, NPCs, and game content.

## Features

- **Quest Management**: Create, edit, and delete quests with multiple objectives
- **NPC Management**: Manage non-player characters and their locations
- **Dashboard**: View statistics and quick access to common actions
- **Full CRUD Operations**: Complete create, read, update, delete functionality

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PubQuest backend running at http://localhost:3000

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The CMS will be available at http://localhost:3002

### Build for Production

```bash
npm run build
npm start
```

## Configuration

Set the backend API URL in `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Project Structure

```
pubquest-cms/
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Dashboard page
│   ├── quests/            # Quest management pages
│   ├── npcs/              # NPC management pages
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable UI components
│   ├── Navigation.tsx     # Main navigation
│   ├── Button.tsx         # Button component
│   ├── Card.tsx           # Card component
│   └── FormInputs.tsx     # Form input components
├── lib/                   # Utilities and API client
│   └── api.ts             # API service layer
└── public/                # Static assets
```

## API Integration

The CMS connects to the PubQuest backend API:

- `GET/POST /api/cms/quests` - Quest management
- `GET/POST /api/cms/npcs` - NPC management
- `PUT/DELETE /api/cms/{resource}/{id}` - Update/delete operations

## Technologies

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Axios** - HTTP client for API calls

## License

MIT
