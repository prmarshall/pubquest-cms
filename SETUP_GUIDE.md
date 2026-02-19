# PubQuest CMS Setup Guide

## Overview

The PubQuest CMS is a full-featured admin panel for managing game content including quests, NPCs, objectives, and rewards. It provides a modern, responsive UI built with Next.js and connects to the PubQuest backend API.

## Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌──────────────┐
│  PubQuest CMS   │────────▶│  Backend API     │────────▶│  PostgreSQL  │
│  (Next.js)      │  HTTP   │  /api/cms/*      │         │  Database    │
│  Port: 3002     │         │  Port: 3000      │         │              │
└─────────────────┘         └──────────────────┘         └──────────────┘
```

## Backend Changes

### New Files Created

1. **`src/api/cms/cms.quests.controller.ts`**
   - Quest CRUD operations
   - Statistics endpoint
   - Quest validation

2. **`src/api/cms/cms.npcs.controller.ts`**
   - NPC CRUD operations
   - NPC-Quest assignment
   - Location management

3. **`src/api/cms/cms.routes.ts`**
   - CMS API routes registration
   - Endpoint definitions

### Modified Files

1. **`src/app.ts`**
   - Added CMS routes: `app.use("/api/cms", cmsRoutes)`

## API Endpoints

### Quest Management

- `GET /api/cms/quests` - List all quests
- `GET /api/cms/quests/:id` - Get quest details
- `POST /api/cms/quests` - Create new quest
- `PUT /api/cms/quests/:id` - Update quest
- `DELETE /api/cms/quests/:id` - Delete quest
- `GET /api/cms/quests/stats` - Get quest statistics

### NPC Management

- `GET /api/cms/npcs` - List all NPCs
- `GET /api/cms/npcs/:id` - Get NPC details
- `POST /api/cms/npcs` - Create new NPC
- `PUT /api/cms/npcs/:id` - Update NPC
- `DELETE /api/cms/npcs/:id` - Delete NPC
- `POST /api/cms/npcs/:id/quests` - Assign quest to NPC
- `DELETE /api/cms/npcs/:npcId/quests/:questId` - Remove quest from NPC

## Frontend Structure

```
pubquest-cms/
├── app/
│   ├── page.tsx              # Home page with navigation cards
│   ├── dashboard/            # Statistics dashboard
│   ├── quests/               # Quest management
│   │   ├── page.tsx          # Quest list
│   │   ├── new/page.tsx      # Create quest
│   │   └── [id]/page.tsx     # Edit quest
│   └── npcs/                 # NPC management
│       ├── page.tsx          # NPC list
│       ├── new/page.tsx      # Create NPC
│       └── [id]/page.tsx     # Edit NPC
├── components/
│   ├── Navigation.tsx        # Top navigation bar
│   ├── Button.tsx            # Reusable button
│   ├── Card.tsx              # Card container
│   └── FormInputs.tsx        # Form components
└── lib/
    └── api.ts                # API client & types
```

## Installation & Setup

### 1. Install Dependencies

```bash
cd pubquest-cms
npm install
```

### 2. Configure Environment

Create `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 3. Start Development Server

```bash
npm run dev
```

The CMS will be available at http://localhost:3002

## Features

### Quest Management

- **Create Quests**: Define title, description, category, rewards
- **Quest Objectives**: Add multiple objectives with types:
  - LOCATION - Visit specific venues
  - SPEND - Spend money
  - COLLECT - Collect items (future)
  - KILL - Defeat enemies (future)
  - TALK - Talk to NPCs (future)
  - REACH_LEVEL - Reach character level (future)
- **Repeatable Quests**: Set cooldown periods for daily/weekly content
- **Prerequisites**: Define requirements (handled in backend)
- **NPC Assignment**: Link quests to quest giver and turn-in NPCs

### NPC Management

- **Create NPCs**: Define name, description, avatar
- **Location**: Set venue ID or custom coordinates
- **Quest Giver**: Mark NPCs as quest givers
- **Greeting Text**: Customize initial dialogue
- **Quest Assignment**: View and manage assigned quests

### Dashboard

- **Statistics**: View counts for quests, objectives, NPCs
- **Category Breakdown**: See distribution by quest type
- **Quick Actions**: Fast access to create/view operations
- **System Info**: Backend API status

## Usage Examples

### Creating a Quest

1. Navigate to **Quests** → **Create Quest**
2. Fill in basic information:
   - Title: "The Golden Pint Adventure"
   - Description: "Find the legendary golden pint"
   - Category: MAIN_STORY
   - Rewards: 500 XP, 50 Gold
3. Add objectives:
   - Objective 1: LOCATION, "Visit The Rusty Spoon"
   - Objective 2: SPEND, "Spend 500 cents"
4. Assign NPCs (optional):
   - Quest Giver: NPC ID 1
   - Turn-in: NPC ID 2
5. Click **Create Quest**

### Creating an NPC

1. Navigate to **NPCs** → **Create NPC**
2. Fill in details:
   - Name: "Bob the Bartender"
   - Description: "A friendly tavern keeper"
   - Greeting: "Welcome to my establishment!"
   - Quest Giver: ✓ (checked)
3. Set location:
   - Option A: Enter Venue ID (e.g., 5)
   - Option B: Enter Lat/Lng coordinates
4. Click **Create NPC**

## Design Patterns

### State Management

- Uses React hooks (useState, useEffect) for local state
- Form state managed per component
- No global state library needed for CMS

### API Integration

- Axios for HTTP requests
- Centralized API client in `lib/api.ts`
- Type-safe with TypeScript interfaces
- Error handling with try-catch and user feedback

### UI Components

- Reusable components (Button, Card, FormInputs)
- Tailwind CSS for styling
- Dark mode support
- Responsive design for mobile/tablet/desktop

## Security Considerations

### Current Implementation

- No authentication (admin-only internal tool)
- Direct API access

### Production Recommendations

1. **Add Authentication**

   ```typescript
   // Add admin auth middleware
   app.use("/api/cms", adminAuthMiddleware, cmsRoutes);
   ```

2. **Add Authorization**
   - Role-based access control
   - Admin-only endpoints

3. **Rate Limiting**
   - Stricter limits for CMS endpoints

4. **CORS Configuration**
   - Restrict CMS API to specific origins

5. **Audit Logging**
   - Track who creates/edits/deletes content
   - Maintain change history

## Future Enhancements

### Phase 1 (Current)

- ✅ Quest CRUD
- ✅ NPC CRUD
- ✅ Dashboard statistics

### Phase 2 (Planned)

- [ ] Dialogue tree editor (visual node graph)
- [ ] Enemy management
- [ ] Item management
- [ ] Venue management integration

### Phase 3 (Future)

- [ ] Quest templates/duplication
- [ ] Bulk operations
- [ ] Import/Export (JSON)
- [ ] Version control for quests
- [ ] Preview mode (test quests)
- [ ] Analytics (quest completion rates)

## Troubleshooting

### Backend Not Connecting

1. Check backend is running: `curl http://localhost:3000`
2. Verify .env.local has correct API URL
3. Check CORS configuration in backend

### Quest Creation Fails

1. Ensure objectives array is not empty
2. Verify NPC IDs exist before assigning
3. Check browser console for errors

### TypeScript Errors

```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

## Contributing

### Code Style

- Use TypeScript for type safety
- Follow existing component patterns
- Keep components focused and reusable
- Add error handling for all API calls

### Testing Checklist

- [ ] Create quest with objectives
- [ ] Edit existing quest
- [ ] Delete quest (check validation)
- [ ] Create NPC with location
- [ ] Edit NPC details
- [ ] View dashboard statistics

## Support

For issues or questions:

1. Check backend logs for API errors
2. Check browser console for frontend errors
3. Verify database schema is up to date
4. Review API endpoint responses

## License

MIT
