# System Patterns

## Architecture

- **Framework**: Next.js 15 (App Router)
- **State Management**: React Hooks (useState, useReducer, useContext) for local state; IndexedDB for persistent state.
- **API Layer**: Next.js Route Handlers (`/api/*`) to proxy requests to OpenRouter.
- **Data Persistence**: `idb` library for easier IndexedDB management.

## Key Technical Decisions

- **Server-side API Proxy**: All AI requests go through `/api/dictionary` to protect the OpenRouter API Key.
- **IndexedDB**: Chosen over LocalStorage for better performance with large datasets and structured data.
- **SRS Algorithm**:
  - Intervals: 1, 3, 7, 14 days.
  - Logic: `hiddenUntil = now + intervals[testedCount]`.
- **Component Structure**:
  - `src/components/ui`: Reusable UI components.
  - `src/components/features`: Feature-specific components (e.g., WordCard, TestQuestion).
  - `src/lib`: Utility functions and core logic (SRS, DB, API).

## Data Flow

1. **Add Word**: User Input -> API Route -> OpenRouter -> JSON Response -> IndexedDB.
2. **Test Word**: IndexedDB -> Test UI -> User Answer -> Update SRS Stats -> IndexedDB.
3. **View Stats**: IndexedDB -> Aggregation Logic -> Chart UI.

## Design Patterns

- **Repository Pattern**: `src/lib/db.ts` acts as a repository for vocabulary data.
- **Strategy Pattern**: (Optional) Different test types (Multiple Choice, Fill-in-the-blank).
