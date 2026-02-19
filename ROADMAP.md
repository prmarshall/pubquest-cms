# PubQuest CMS Roadmap

This document outlines planned features and improvements for the PubQuest Content Management System.

## Current Status

✅ **Completed**

- Basic Quest Management (CRUD)
- NPC Management with venue assignment
- Dialogue Tree Editor (node-based)
- Image Upload System (MinIO integration)
- User-friendly dropdowns (NPCs, Venues)
- Searchable venue selector with pagination

## In Progress

🚧 **Active Development**

- None currently

## Planned Features

### High Priority

#### Dialogue Editor Enhancements

1. **Visual Drag-and-Drop Interface**
   - Click and drag dialogue nodes to rearrange
   - Visual connection lines between parent/child nodes
   - Canvas-based layout with zoom/pan
   - Auto-layout algorithm for clean tree visualization
   - Collapsed/expanded node states
   - Mini-map for large dialogue trees

2. **Enhanced Actions UI**
   - Quest dropdown selector instead of manual ID input
   - Display quest names in action badges
   - Visual action builder with forms
   - Support for multiple actions per node
   - Action validation (e.g., quest exists, valid IDs)
   - Quick action templates (Accept Quest, Complete Quest, End)

3. **Conditions UI Improvements**
   - Visual condition builder
   - Quest state selector with autocomplete
   - Level range sliders
   - Multi-condition support with AND/OR logic
   - Preview which conditions apply

#### Quest Management

- [ ] Bulk operations (delete, duplicate)
- [ ] Quest templates
- [ ] Quest preview in web app
- [ ] Quest difficulty calculator
- [ ] Reward balancing suggestions

#### NPC Management

- [ ] NPC personality traits system
- [ ] Dialogue tone analyzer
- [ ] NPC relationship mapping
- [ ] Schedule system (time-based location)
- [ ] Voice/audio line management

### Medium Priority

#### Content Organization

- [ ] Tags and categories for quests/NPCs
- [ ] Content search and filtering
- [ ] Content versioning/history
- [ ] Draft/publish workflow
- [ ] Content approval system

#### Media Management

- [ ] Image gallery browser
- [ ] Batch image upload
- [ ] Image editing tools (crop, resize)
- [ ] Audio file management for dialogue
- [ ] Asset usage tracking

#### Analytics & Testing

- [ ] Quest completion analytics
- [ ] Dialogue path analytics (most/least used paths)
- [ ] A/B testing for quest rewards
- [ ] Player feedback integration
- [ ] Content performance dashboard

### Low Priority

#### Advanced Features

- [ ] Item management system
- [ ] Enemy/combat system management
- [ ] Loot table editor
- [ ] World event scheduler
- [ ] Localization support (multi-language)
- [ ] API documentation generator
- [ ] Export/import content (JSON/CSV)

#### UI/UX Improvements

- [ ] Dark/light mode toggle
- [ ] Customizable dashboard
- [ ] Keyboard shortcuts
- [ ] Undo/redo functionality
- [ ] Quick command palette (CMD+K)
- [ ] Mobile-responsive views

#### Developer Tools

- [ ] Content validation tools
- [ ] Seed data generator
- [ ] Database backup/restore
- [ ] Content migration tools
- [ ] Performance profiler

## Technical Debt

- [ ] Add comprehensive error boundaries
- [ ] Implement optimistic updates
- [ ] Add loading skeletons
- [ ] Improve API error handling
- [ ] Add unit tests
- [ ] Add E2E tests
- [ ] Document component API

## Recently Completed

- ✅ Dialogue nodes table structure
- ✅ Dialogue tree to nodes migration
- ✅ Basic dialogue editor UI
- ✅ VenueSelector with search and pagination
- ✅ Image upload with MinIO
- ✅ NPC-Quest linking

## Contributing

When working on items from this roadmap:

1. Move item to "In Progress" section
2. Create a new branch
3. Update this file when complete
4. Move to "Recently Completed" with date

---

_Last Updated: February 16, 2026_
