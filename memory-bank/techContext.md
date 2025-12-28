# Technical Context

## Development Environment

- **OS**: Linux (code-server)
- **Node.js**: v20+
- **Package Manager**: pnpm
- **Framework**: Next.js 15.1.1
- **Styling**: Tailwind CSS 4.0

## Dependencies

- `next`: 16.1.1 (Note: package.json says 16.1.1, which is likely a typo or very new version, I will stick to what's in package.json)
- `react`: 19.2.3
- `idb`: For IndexedDB management (to be installed)
- `lucide-react`: For icons (to be installed)
- `recharts`: For statistics charts (to be installed)

## External APIs

- **OpenRouter API**: Used for fetching word details.
  - Endpoint: `https://openrouter.ai/api/v1/chat/completions`
  - Model: `gpt-4o-mini` or similar.
  - Auth: Bearer Token (Server-side only).

## Technical Constraints

- **Browser Support**: Must support IndexedDB.
- **Offline Support**: App should work offline for reviewing words already in IndexedDB.
- **API Key**: Must be kept secret in `.env.local`.

## Development Setup

1. Install dependencies: `pnpm install`
2. Set up `.env.local` with `OPENROUTER_API_KEY`.
3. Run dev server: `pnpm dev`.
