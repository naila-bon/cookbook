# Cookbook - Personal PWA Recipe App

**Overview**
- **Purpose**: A small, personal Progressive Web App (PWA) for creating, viewing, and organizing recipes locally.
- **Audience**: Personal use - fast offline access to recipes on desktop and mobile.

**Features**
- **Add & Edit**: Create and edit recipes with steps and ingredients.
- **Offline First**: App works offline with local storage and sync-friendly exports.
- **Search & Slugging**: Quick lookup via titles and slug-generated URLs.
- **Backup/Export**: Manual backup and restore of recipe data.

**Tech Stack**
- **Framework**: React + TypeScript
- **Build**: Vite
- **Storage**: IndexedDB (via a lightweight local DB wrapper)
- **PWA**: Service worker + manifest (via Vite plugin)

**Architecture**
- **UI Layer**: React components and pages under `src/` (component-driven, small stateful pieces).
- **Routing**: Client-side router for navigation and deep-linking to recipes.
- **Persistence**: Local DB (IndexedDB) for recipes and metadata; exportable JSON for backups.

**Offline & Data Storage**
- **Primary**: IndexedDB stores recipes and attachments for offline usage. See [src/lib/db.ts](src/lib/db.ts) for DB utilities.
- **PWA**: App shell cached by the service worker so core UI loads offline.

**Backup System**
- **Manual Export/Import**: Export recipes to a JSON file and import to restore.
- **UI Tooling**: Backup features exposed via the backup manager component at [src/components/BackupManager.tsx](src/components/BackupManager.tsx).

**Project Structure**
- **src/**: Application source
- **src/pages/**: Views (Home, AddRecipe, RecipeDetail)
- **src/components/**: Reusable UI components (see `BackupManager.tsx`, `SortableRecipeCard.tsx`)
- **src/lib/**: Small utilities and IndexedDB wrapper (`db.ts`, `slugify.ts`)
- **public/**: Static assets and icons for the PWA manifest
